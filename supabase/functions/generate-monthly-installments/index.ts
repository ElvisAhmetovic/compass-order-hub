import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { jsPDF } from "https://esm.sh/jspdf@2.5.1";
import { isCompanyWeekend } from "../_shared/businessDays.ts";
import { stripeBillsContract } from "../_shared/stripeRules.ts";
import { BANK_ACCOUNTS, shouldHandOff } from "./monthlyRules.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY_ABMEDIA");

// ── Resend pacing helpers ──────────────────────────────────────────
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Resend default account limit is 2 req/sec. We send 2 emails per contract
// (client invoice + team copy). Tuned so we stay safely under that ceiling
// even when several invocations run back-to-back.
const INTER_EMAIL_DELAY_MS = 2000;   // pause between client and team email
const INTER_CONTRACT_DELAY_MS = 4000; // pause between contracts in batch mode
const RATE_LIMIT_BACKOFF_MS = 1500;
   // extra sleep after a 429 before retrying

// Wrap a Resend send with one automatic retry on HTTP 429 (Too Many Requests).
async function resendFetchWithRetry(body: unknown): Promise<Response> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify(body),
    });
    if (res.status !== 429) return res;
    console.warn(`Resend 429 received, sleeping ${RATE_LIMIT_BACKOFF_MS}ms before retry (attempt ${attempt + 1})`);
    await sleep(RATE_LIMIT_BACKOFF_MS);
  }
  // Final attempt — return whatever Resend gives us (caller logs it).
  return fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${RESEND_API_KEY}` },
    body: JSON.stringify(body),
  });
}

const TEAM_EMAILS = [
  "angelina@abmedia-team.com",
  "service@team-abmedia.com",
  "thomas.thomasklein@gmail.com",
  "invoice@mediaamarketing.com",
  "jungabmedia@gmail.com",
  "wolfabmedia@gmail.com",
  "marcusabmedia@gmail.com",
  "paulkatz.abmedia@gmail.com",
  "ajosesales36@gmail.com",
  "georgabmediateam@gmail.com",
  "jannes@scoolfinanceedu.com",
  "Ikram@team-abmedia.com",
  "johan@team-abmedia.com",
];

// ── Language detection from company address ────────────────────────
type Lang = "en" | "de" | "nl" | "fr" | "es" | "da" | "no" | "cs" | "pl" | "sv";

function detectLanguageFromAddress(address: string | null): Lang {
  if (!address) return "en";
  const lower = address.toLowerCase();
  const map: [RegExp, Lang][] = [
    [/deutschland|germany|berlin|münchen|munich|hamburg|köln|frankfurt|düsseldorf|duisburg|stuttgart/, "de"],
    [/nederland|netherlands|amsterdam|rotterdam|den haag|utrecht/, "nl"],
    [/france|frankreich|paris|lyon|marseille/, "fr"],
    [/españa|spain|spanien|madrid|barcelona/, "es"],
    [/danmark|denmark|dänemark|copenhagen|københavn/, "da"],
    [/norge|norway|norwegen|oslo|bergen/, "no"],
    [/česk|czech|tschech|prague|prag|praha/, "cs"],
    [/polska|poland|polen|warsaw|warschau|warszawa|kraków/, "pl"],
    [/sverige|sweden|schweden|stockholm|göteborg|malmö/, "sv"],
    [/österreich|austria|wien|vienna|graz|salzburg/, "de"],
    [/schweiz|switzerland|zürich|zurich|bern|basel/, "de"],
  ];
  for (const [regex, lang] of map) {
    if (regex.test(lower)) return lang;
  }
  return "en";
}

// ── Localized month names ──────────────────────────────────────────
const MONTH_NAMES: Record<Lang, string[]> = {
  en: ["January","February","March","April","May","June","July","August","September","October","November","December"],
  de: ["Januar","Februar","März","April","Mai","Juni","Juli","August","September","Oktober","November","Dezember"],
  nl: ["Januari","Februari","Maart","April","Mei","Juni","Juli","Augustus","September","Oktober","November","December"],
  fr: ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
  es: ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"],
  da: ["Januar","Februar","Marts","April","Maj","Juni","Juli","August","September","Oktober","November","December"],
  no: ["Januar","Februar","Mars","April","Mai","Juni","Juli","August","September","Oktober","November","Desember"],
  cs: ["Leden","Únor","Březen","Duben","Květen","Červen","Červenec","Srpen","Září","Říjen","Listopad","Prosinec"],
  pl: ["Styczeń","Luty","Marzec","Kwiecień","Maj","Czerwiec","Lipiec","Sierpień","Wrzesień","Październik","Listopad","Grudzień"],
  sv: ["Januari","Februari","Mars","April","Maj","Juni","Juli","Augusti","September","Oktober","November","December"],
};

// ── PDF label translations ─────────────────────────────────────────
const PDF_LABELS: Record<Lang, {
  invoiceRecipient: string; invoiceNumber: string; invoiceDate: string; dueDate: string;
  invoiceTitle: string; description: string; quantity: string; unitPrice: string; total: string;
  netAmount: string; vat: string; totalAmount: string; paymentTermsTitle: string;
  paymentTermsLine1: string; paymentTermsLine2: string; bankDetails: string;
  unit: string; vatId: string; taxNumber: string; director: string; regNumber: string;
}> = {
  en: {
    invoiceRecipient: "Invoice Recipient:", invoiceNumber: "Invoice Number:", invoiceDate: "Invoice Date:", dueDate: "Due Date:",
    invoiceTitle: "INVOICE", description: "Description", quantity: "Qty", unitPrice: "Unit Price", total: "Total",
    netAmount: "Net Amount:", vat: "VAT:", totalAmount: "Total Amount:",
    paymentTermsTitle: "Payment Terms",
    paymentTermsLine1: "Please pay the invoice amount by the due date stated above, without deduction.",
    paymentTermsLine2: "",
    bankDetails: "Bank Details:", unit: "Month",
    vatId: "VAT ID:", taxNumber: "Tax Number:", director: "Director:", regNumber: "Reg. No.:",
  },
  de: {
    invoiceRecipient: "Rechnungsempfänger:", invoiceNumber: "Rechnungsnummer:", invoiceDate: "Rechnungsdatum:", dueDate: "Fälligkeitsdatum:",
    invoiceTitle: "RECHNUNG", description: "Beschreibung", quantity: "Menge", unitPrice: "Einzelpreis", total: "Gesamt",
    netAmount: "Nettobetrag:", vat: "MwSt.:", totalAmount: "Gesamtbetrag:",
    paymentTermsTitle: "Zahlungsbedingungen",
    paymentTermsLine1: "Bitte überweisen Sie den Rechnungsbetrag ohne Abzug bis zum oben genannten Fälligkeitsdatum.",
    paymentTermsLine2: "",
    bankDetails: "Bankverbindungen:", unit: "Monat",
    vatId: "USt-IdNr:", taxNumber: "Steuernummer:", director: "Geschäftsführer:", regNumber: "Handelsregisternr:",
  },
  nl: {
    invoiceRecipient: "Factuurontvanger:", invoiceNumber: "Factuurnummer:", invoiceDate: "Factuurdatum:", dueDate: "Vervaldatum:",
    invoiceTitle: "FACTUUR", description: "Omschrijving", quantity: "Aantal", unitPrice: "Prijs per eenheid", total: "Totaal",
    netAmount: "Nettobedrag:", vat: "BTW:", totalAmount: "Totaalbedrag:",
    paymentTermsTitle: "Betalingsvoorwaarden",
    paymentTermsLine1: "Gelieve het factuurbedrag zonder aftrek vóór de hierboven vermelde vervaldatum te betalen.",
    paymentTermsLine2: "",
    bankDetails: "Bankgegevens:", unit: "Maand",
    vatId: "BTW-nr:", taxNumber: "Belastingnummer:", director: "Directeur:", regNumber: "KvK-nr:",
  },
  fr: {
    invoiceRecipient: "Destinataire de la facture:", invoiceNumber: "Numéro de facture:", invoiceDate: "Date de facture:", dueDate: "Date d'échéance:",
    invoiceTitle: "FACTURE", description: "Description", quantity: "Quantité", unitPrice: "Prix unitaire", total: "Total",
    netAmount: "Montant net:", vat: "TVA:", totalAmount: "Montant total:",
    paymentTermsTitle: "Conditions de paiement",
    paymentTermsLine1: "Veuillez régler le montant de la facture sans déduction avant la date d'échéance indiquée ci-dessus.",
    paymentTermsLine2: "",
    bankDetails: "Coordonnées bancaires:", unit: "Mois",
    vatId: "N° TVA:", taxNumber: "N° fiscal:", director: "Directeur:", regNumber: "N° registre:",
  },
  es: {
    invoiceRecipient: "Destinatario de la factura:", invoiceNumber: "Número de factura:", invoiceDate: "Fecha de factura:", dueDate: "Fecha de vencimiento:",
    invoiceTitle: "FACTURA", description: "Descripción", quantity: "Cantidad", unitPrice: "Precio unitario", total: "Total",
    netAmount: "Importe neto:", vat: "IVA:", totalAmount: "Importe total:",
    paymentTermsTitle: "Condiciones de pago",
    paymentTermsLine1: "Por favor, pague el importe de la factura sin deducciones antes de la fecha de vencimiento indicada arriba.",
    paymentTermsLine2: "",
    bankDetails: "Datos bancarios:", unit: "Mes",
    vatId: "NIF/IVA:", taxNumber: "N° fiscal:", director: "Director:", regNumber: "N° registro:",
  },
  da: {
    invoiceRecipient: "Fakturamodtager:", invoiceNumber: "Fakturanummer:", invoiceDate: "Fakturadato:", dueDate: "Forfaldsdato:",
    invoiceTitle: "FAKTURA", description: "Beskrivelse", quantity: "Antal", unitPrice: "Enhedspris", total: "Total",
    netAmount: "Nettobeløb:", vat: "Moms:", totalAmount: "Totalbeløb:",
    paymentTermsTitle: "Betalingsbetingelser",
    paymentTermsLine1: "Betal venligst fakturabeløbet uden fradrag senest på den ovenfor angivne forfaldsdato.",
    paymentTermsLine2: "",
    bankDetails: "Bankoplysninger:", unit: "Måned",
    vatId: "Moms-nr:", taxNumber: "Skattenummer:", director: "Direktør:", regNumber: "Reg.nr:",
  },
  no: {
    invoiceRecipient: "Fakturamottaker:", invoiceNumber: "Fakturanummer:", invoiceDate: "Fakturadato:", dueDate: "Forfallsdato:",
    invoiceTitle: "FAKTURA", description: "Beskrivelse", quantity: "Antall", unitPrice: "Enhetspris", total: "Total",
    netAmount: "Nettobeløp:", vat: "MVA:", totalAmount: "Totalbeløp:",
    paymentTermsTitle: "Betalingsbetingelser",
    paymentTermsLine1: "Vennligst betal fakturabeløpet uten fradrag innen forfallsdatoen angitt ovenfor.",
    paymentTermsLine2: "",
    bankDetails: "Bankdetaljer:", unit: "Måned",
    vatId: "MVA-nr:", taxNumber: "Skattenummer:", director: "Direktør:", regNumber: "Reg.nr:",
  },
  cs: {
    invoiceRecipient: "Příjemce faktury:", invoiceNumber: "Číslo faktury:", invoiceDate: "Datum vystavení:", dueDate: "Datum splatnosti:",
    invoiceTitle: "FAKTURA", description: "Popis", quantity: "Množství", unitPrice: "Jednotková cena", total: "Celkem",
    netAmount: "Částka bez DPH:", vat: "DPH:", totalAmount: "Celková částka:",
    paymentTermsTitle: "Platební podmínky",
    paymentTermsLine1: "Uhraďte prosím částku faktury bez srážek do výše uvedeného data splatnosti.",
    paymentTermsLine2: "",
    bankDetails: "Bankovní spojení:", unit: "Měsíc",
    vatId: "DIČ:", taxNumber: "IČO:", director: "Jednatel:", regNumber: "Reg. č.:",
  },
  pl: {
    invoiceRecipient: "Odbiorca faktury:", invoiceNumber: "Numer faktury:", invoiceDate: "Data wystawienia:", dueDate: "Termin płatności:",
    invoiceTitle: "FAKTURA", description: "Opis", quantity: "Ilość", unitPrice: "Cena jednostkowa", total: "Razem",
    netAmount: "Kwota netto:", vat: "VAT:", totalAmount: "Kwota brutto:",
    paymentTermsTitle: "Warunki płatności",
    paymentTermsLine1: "Prosimy o zapłatę kwoty faktury bez potrąceń do podanego powyżej terminu płatności.",
    paymentTermsLine2: "",
    bankDetails: "Dane bankowe:", unit: "Miesiąc",
    vatId: "NIP:", taxNumber: "Nr podatkowy:", director: "Dyrektor:", regNumber: "Nr rejestrowy:",
  },
  sv: {
    invoiceRecipient: "Fakturamottagare:", invoiceNumber: "Fakturanummer:", invoiceDate: "Fakturadatum:", dueDate: "Förfallodatum:",
    invoiceTitle: "FAKTURA", description: "Beskrivning", quantity: "Antal", unitPrice: "Enhetspris", total: "Totalt",
    netAmount: "Nettobelopp:", vat: "Moms:", totalAmount: "Totalbelopp:",
    paymentTermsTitle: "Betalningsvillkor",
    paymentTermsLine1: "Vänligen betala fakturabeloppet utan avdrag senast på det förfallodatum som anges ovan.",
    paymentTermsLine2: "",
    bankDetails: "Bankuppgifter:", unit: "Månad",
    vatId: "Moms-nr:", taxNumber: "Skattenummer:", director: "Direktör:", regNumber: "Reg.nr:",
  },
};

// ── Email translations ─────────────────────────────────────────────
const EMAIL_TRANSLATIONS: Record<Lang, {
  subject: (invoiceNumber: string, monthLabel: string, price: string) => string;
  greeting: (name: string) => string;
  body: (monthLabel: string) => string;
  invoiceNumberLabel: string; periodLabel: string; amountLabel: string;
  attachmentNote: string; paymentRequest: string; questionsNote: string;
  closing: string;
}> = {
  en: {
    subject: (inv, month, price) => `Invoice ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hello ${name},`,
    body: (month) => `Please find attached your invoice for <strong>${month}</strong>.`,
    invoiceNumberLabel: "Invoice Number:", periodLabel: "Period:", amountLabel: "Amount:",
    attachmentNote: "The invoice is attached as a PDF.", paymentRequest: "Please pay the amount by the due date stated on the invoice.",
    questionsNote: "If you have any questions, please don't hesitate to contact us.", closing: "Kind regards,",
  },
  de: {
    subject: (inv, month, price) => `Rechnung ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hallo ${name},`,
    body: (month) => `anbei erhalten Sie Ihre Rechnung für <strong>${month}</strong>.`,
    invoiceNumberLabel: "Rechnungsnummer:", periodLabel: "Zeitraum:", amountLabel: "Betrag:",
    attachmentNote: "Die Rechnung finden Sie als PDF im Anhang.", paymentRequest: "Bitte überweisen Sie den Betrag bis zum auf der Rechnung angegebenen Fälligkeitsdatum.",
    questionsNote: "Bei Fragen stehen wir Ihnen gerne zur Verfügung.", closing: "Mit freundlichen Grüßen,",
  },
  nl: {
    subject: (inv, month, price) => `Factuur ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hallo ${name},`,
    body: (month) => `bijgevoegd vindt u uw factuur voor <strong>${month}</strong>.`,
    invoiceNumberLabel: "Factuurnummer:", periodLabel: "Periode:", amountLabel: "Bedrag:",
    attachmentNote: "De factuur is als PDF bijgevoegd.", paymentRequest: "Gelieve het bedrag te betalen vóór de vervaldatum op de factuur.",
    questionsNote: "Heeft u vragen? Neem gerust contact met ons op.", closing: "Met vriendelijke groet,",
  },
  fr: {
    subject: (inv, month, price) => `Facture ${inv} – ${month} – ${price}`,
    greeting: (name) => `Bonjour ${name},`,
    body: (month) => `veuillez trouver ci-joint votre facture pour <strong>${month}</strong>.`,
    invoiceNumberLabel: "Numéro de facture:", periodLabel: "Période:", amountLabel: "Montant:",
    attachmentNote: "La facture est jointe en PDF.", paymentRequest: "Veuillez régler le montant avant la date d'échéance indiquée sur la facture.",
    questionsNote: "Pour toute question, n'hésitez pas à nous contacter.", closing: "Cordialement,",
  },
  es: {
    subject: (inv, month, price) => `Factura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hola ${name},`,
    body: (month) => `adjunto encontrará su factura para <strong>${month}</strong>.`,
    invoiceNumberLabel: "Número de factura:", periodLabel: "Período:", amountLabel: "Importe:",
    attachmentNote: "La factura se adjunta en formato PDF.", paymentRequest: "Por favor, pague el importe antes de la fecha de vencimiento indicada en la factura.",
    questionsNote: "Si tiene alguna pregunta, no dude en contactarnos.", closing: "Un cordial saludo,",
  },
  da: {
    subject: (inv, month, price) => `Faktura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hej ${name},`,
    body: (month) => `vedlagt finder du din faktura for <strong>${month}</strong>.`,
    invoiceNumberLabel: "Fakturanummer:", periodLabel: "Periode:", amountLabel: "Beløb:",
    attachmentNote: "Fakturaen er vedhæftet som PDF.", paymentRequest: "Betal venligst beløbet senest på forfaldsdatoen på fakturaen.",
    questionsNote: "Har du spørgsmål, er du velkommen til at kontakte os.", closing: "Med venlig hilsen,",
  },
  no: {
    subject: (inv, month, price) => `Faktura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hei ${name},`,
    body: (month) => `vedlagt finner du din faktura for <strong>${month}</strong>.`,
    invoiceNumberLabel: "Fakturanummer:", periodLabel: "Periode:", amountLabel: "Beløp:",
    attachmentNote: "Fakturaen er vedlagt som PDF.", paymentRequest: "Vennligst betal beløpet innen forfallsdatoen på fakturaen.",
    questionsNote: "Har du spørsmål, er du velkommen til å kontakte oss.", closing: "Med vennlig hilsen,",
  },
  cs: {
    subject: (inv, month, price) => `Faktura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Dobrý den ${name},`,
    body: (month) => `v příloze naleznete svou fakturu za <strong>${month}</strong>.`,
    invoiceNumberLabel: "Číslo faktury:", periodLabel: "Období:", amountLabel: "Částka:",
    attachmentNote: "Faktura je přiložena ve formátu PDF.", paymentRequest: "Uhraďte prosím částku do data splatnosti uvedeného na faktuře.",
    questionsNote: "V případě dotazů nás neváhejte kontaktovat.", closing: "S pozdravem,",
  },
  pl: {
    subject: (inv, month, price) => `Faktura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Dzień dobry ${name},`,
    body: (month) => `w załączeniu przesyłamy fakturę za <strong>${month}</strong>.`,
    invoiceNumberLabel: "Numer faktury:", periodLabel: "Okres:", amountLabel: "Kwota:",
    attachmentNote: "Faktura jest załączona w formacie PDF.", paymentRequest: "Prosimy o zapłatę kwoty do terminu płatności podanego na fakturze.",
    questionsNote: "W razie pytań prosimy o kontakt.", closing: "Z poważaniem,",
  },
  sv: {
    subject: (inv, month, price) => `Faktura ${inv} – ${month} – ${price}`,
    greeting: (name) => `Hej ${name},`,
    body: (month) => `bifogat finner du din faktura för <strong>${month}</strong>.`,
    invoiceNumberLabel: "Fakturanummer:", periodLabel: "Period:", amountLabel: "Belopp:",
    attachmentNote: "Fakturan bifogas som PDF.", paymentRequest: "Vänligen betala beloppet senast på förfallodatumet på fakturan.",
    questionsNote: "Har du frågor är du välkommen att kontakta oss.", closing: "Med vänliga hälsningar,",
  },
};

// ── Invoice DB text translations ───────────────────────────────────
const INVOICE_DB_TEXT: Record<Lang, {
  notes: (monthLabel: string) => string;
  paymentTerms: string;
  lineDescription: (desc: string | null, monthLabel: string) => string;
}> = {
  en: { notes: (m) => `Automatically generated invoice for ${m}`, paymentTerms: "Please pay the invoice amount by the due date stated above, without deduction.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Monthly Service – ${m}` },
  de: { notes: (m) => `Automatisch generierte Rechnung für ${m}`, paymentTerms: "Bitte überweisen Sie den Rechnungsbetrag ohne Abzug bis zum oben genannten Fälligkeitsdatum.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Monatliche Dienstleistung – ${m}` },
  nl: { notes: (m) => `Automatisch gegenereerde factuur voor ${m}`, paymentTerms: "Gelieve het factuurbedrag zonder aftrek vóór de hierboven vermelde vervaldatum te betalen.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Maandelijkse dienst – ${m}` },
  fr: { notes: (m) => `Facture générée automatiquement pour ${m}`, paymentTerms: "Veuillez régler le montant de la facture sans déduction avant la date d'échéance indiquée ci-dessus.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Service mensuel – ${m}` },
  es: { notes: (m) => `Factura generada automáticamente para ${m}`, paymentTerms: "Por favor, pague el importe de la factura sin deducciones antes de la fecha de vencimiento indicada arriba.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Servicio mensual – ${m}` },
  da: { notes: (m) => `Automatisk genereret faktura for ${m}`, paymentTerms: "Betal venligst fakturabeløbet uden fradrag senest på den ovenfor angivne forfaldsdato.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Månedlig service – ${m}` },
  no: { notes: (m) => `Automatisk generert faktura for ${m}`, paymentTerms: "Vennligst betal fakturabeløpet uten fradrag innen forfallsdatoen angitt ovenfor.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Månedlig tjeneste – ${m}` },
  cs: { notes: (m) => `Automaticky vygenerovaná faktura za ${m}`, paymentTerms: "Uhraďte prosím částku faktury bez srážek do výše uvedeného data splatnosti.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Měsíční služba – ${m}` },
  pl: { notes: (m) => `Automatycznie wygenerowana faktura za ${m}`, paymentTerms: "Prosimy o zapłatę kwoty faktury bez potrąceń do podanego powyżej terminu płatności.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Usługa miesięczna – ${m}` },
  sv: { notes: (m) => `Automatiskt genererad faktura för ${m}`, paymentTerms: "Vänligen betala fakturabeloppet utan avdrag senast på det förfallodatum som anges ovan.", lineDescription: (d, m) => d ? `${d} – ${m}` : `Månadstjänst – ${m}` },
};

// Company info (matches frontend defaults)
const COMPANY = {
  name: "Media Marketing",
  contactPerson: "Annalena Klein",
  street: "Düsseldorfer Str. 32",
  postal: "47051",
  city: "Duisburg",
  country: "Germany",
  phone: "+49 203 7090 1754",
  fax: "",
  email: "",
  website: "https://www.mediaamarketing.com/de",
  registrationNumber: "17507679",
  vatId: "",
  taxNumber: "",
  director: "Annalena Klein",
};

const REGISTERED_OFFICE = "Monomark House, 27 Old Gloucester Street, London WC1N 3AX, United Kingdom";



const LOGO_URL = "https://empriatech.com/__l5e/assets-v1/c75cf69c-b426-41f3-a0ee-f479e4acf86e/media-marketing-symbol.png";
function bytesToBase64(input: Uint8Array | ArrayBuffer): string {
  const b = input instanceof Uint8Array ? input : new Uint8Array(input);
  let bin = "";
  for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(bin);
}

let logoCache: string | null | undefined;
async function getLogoDataUrl(): Promise<string | null> {
  if (logoCache !== undefined) return logoCache;
  try {
    const r = await fetch(LOGO_URL, { redirect: "follow" });
    if (!r.ok) throw new Error(`logo ${r.status}`);
    const b = new Uint8Array(await r.arrayBuffer());
    let bin = "";
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode(...b.subarray(i, i + 0x8000));
    logoCache = `data:image/png;base64,${btoa(bin)}`;
  } catch (e) {
    console.error("Logo fetch failed", e);
    logoCache = null;
  }
  return logoCache;
}

function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: currency || "EUR" }).format(amount);
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

// ── Find or create client ──────────────────────────────────────────
async function findOrCreateClient(supabase: any, contract: any): Promise<string> {
  // Try email + name match first (prevents wrong client when multiple companies share an email)
  const name = String(contract.client_name || "").trim();
  const { data: sameEmail } = await supabase
    .from("clients")
    .select("id, name")
    .eq("email", contract.client_email);

  const exact = (sameEmail || []).find((c: any) => String(c.name || "").trim().toLowerCase() === name.toLowerCase());
  if (exact) return exact.id;

  // Fallback to an email-only match only when exactly one client uses that email
  // and no other package shares it (otherwise each package gets its own client).
  if ((sameEmail || []).length === 1) {
    const { count } = await supabase
      .from("monthly_contracts")
      .select("id", { count: "exact", head: true })
      .eq("client_email", contract.client_email);
    if ((count || 0) <= 1) return sameEmail[0].id;
  }

  const { data: newClient, error } = await supabase
    .from("clients")
    .insert({
      name: name,
      email: contract.client_email,
      address: contract.company_address || null,
      phone: contract.contact_phone || null,
    })
    .select("id")
    .single();

  if (error) throw new Error(`Failed to create client: ${error.message}`);
  return newClient.id;
}

// Due date is never before the issue date: max(issue + 7 days, installment due)
function computeDueDate(issueDate: string, installmentDue?: string | null): string {
  const d = new Date(issueDate + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + 7);
  const min = d.toISOString().split("T")[0];
  return installmentDue && installmentDue > min ? installmentDue : min;
}

// ── Create invoice + line item ─────────────────────────────────────
async function createInvoice(
  supabase: any,
  clientId: string,
  contract: any,
  monthLabel: string,
  dueDate: string,
  lang: Lang,
): Promise<{ invoiceId: string; invoiceNumber: string; issueDate: string }> {
  const { data: invoiceNumber, error: rpcErr } = await supabase.rpc("generate_invoice_number", { prefix_param: "INV" });
  if (rpcErr) throw new Error(`Failed to generate invoice number: ${rpcErr.message}`);

  const totalAmount = contract.monthly_amount;
  const vatRate = contract.vat_enabled ? (contract.vat_rate || 0) : 0;
  const netAmount = vatRate > 0 ? Math.round((totalAmount / (1 + vatRate)) * 100) / 100 : totalAmount;
  const vatAmount = vatRate > 0 ? Math.round((totalAmount - netAmount) * 100) / 100 : 0;
  const issueDate = new Date().toISOString().split("T")[0];
  const userId = contract.created_by || "00000000-0000-0000-0000-000000000000";
  const dbText = INVOICE_DB_TEXT[lang];

  const { data: invoice, error: invErr } = await supabase
    .from("invoices")
    .insert({
      invoice_number: invoiceNumber,
      client_id: clientId,
      issue_date: issueDate,
      due_date: dueDate,
      total_amount: totalAmount,
      net_amount: netAmount,
      vat_amount: vatAmount,
      currency: contract.currency || "EUR",
      status: "sent",
      user_id: userId,
      notes: dbText.notes(monthLabel),
      payment_terms: dbText.paymentTerms,
      bill_to_name: String(contract.client_name || "").trim() || null,
      bill_to_email: contract.client_email || null,
      bill_to_address: contract.company_address || null,
      next_reminder_at: new Date(Date.now() + 168 * 60 * 60 * 1000).toISOString(),
    })
    .select("id")
    .single();

  if (invErr) throw new Error(`Failed to create invoice: ${invErr.message}`);

  const description = dbText.lineDescription(contract.description, monthLabel);

  await supabase.from("invoice_line_items").insert({
    invoice_id: invoice.id,
    item_description: description,
    quantity: 1,
    unit: PDF_LABELS[lang].unit,
    unit_price: netAmount,
    vat_rate: vatRate,
    discount_rate: 0,
    line_total: totalAmount,
  });

  return { invoiceId: invoice.id, invoiceNumber, issueDate };
}

// ── Generate PDF with jsPDF ────────────────────────────────────────
function generateInvoicePDF(
  invoiceNumber: string,
  issueDate: string,
  dueDate: string,
  clientName: string,
  clientAddress: string | null,
  clientEmail: string,
  description: string,
  netAmount: number,
  vatAmount: number,
  totalAmount: number,
  currency: string,
  lang: Lang,
  logoDataUrl: string | null = null,
): Uint8Array {
  const L = PDF_LABELS[lang];
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageWidth = 210;
  const marginLeft = 20;
  const marginRight = 20;
  const contentWidth = pageWidth - marginLeft - marginRight;
  let y = 20;

  // ── Header ──
  if (logoDataUrl) {
    try {
      doc.addImage(logoDataUrl, "PNG", pageWidth - marginRight - 30, 10, 30, 19.8, "mm-logo", "FAST");
    } catch (e) { console.error("addImage failed", e); }
  }
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("Media Marketing", marginLeft, y);
  y += 8;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`${lang === "de" ? "Registrierter Sitz:" : "Registered office:"} ${REGISTERED_OFFICE}`, marginLeft, y);
  y += 5;
  doc.text(`${lang === "de" ? "Büroadresse:" : "Office address:"} ${COMPANY.street}, ${COMPANY.postal} ${COMPANY.city}, ${COMPANY.country}`, marginLeft, y);
  y += 5;
  doc.text(COMPANY.email ? `Tel: ${COMPANY.phone} | E-Mail: ${COMPANY.email}` : `Tel: ${COMPANY.phone}`, marginLeft, y);
  y += 5;
  if (COMPANY.vatId) {
    doc.text(`${L.vatId} ${COMPANY.vatId} | ${L.taxNumber} ${COMPANY.taxNumber}`, marginLeft, y);
    y += 5;
  }
  doc.text(`${L.director} ${COMPANY.director} | ${L.regNumber} ${COMPANY.registrationNumber}`, marginLeft, y);
  y += 3;

  // Separator line
  doc.setDrawColor(200, 200, 200);
  doc.setLineWidth(0.5);
  doc.line(marginLeft, y, pageWidth - marginRight, y);
  y += 10;

  // ── Client info ──
  // Sanitize text to keep jsPDF helvetica (WinAnsi/Latin-1) from falling back
  // to a UTF-16 path that corrupts the whole line (e.g. U+2011 non-breaking
  // hyphen in "Luis‑Mickaël" produced &V&i&l&l&a&... output in INV-2026-854).
  // Pipeline: NFKC normalize → strip zero-width/bidi/controls → fold whitespace
  // → normalize punctuation → NFC + strip stray combining marks → transliterate
  // common non-Latin-1 EU letters → replace any remaining >0xFF with '?'.
  const TRANSLIT: Record<string, string> = {
    "ą":"a","Ą":"A","ć":"c","Ć":"C","ę":"e","Ę":"E","ł":"l","Ł":"L",
    "ń":"n","Ń":"N","ś":"s","Ś":"S","ź":"z","Ź":"Z","ż":"z","Ż":"Z",
    "č":"c","Č":"C","ď":"d","Ď":"D","ě":"e","Ě":"E","ň":"n","Ň":"N",
    "ř":"r","Ř":"R","š":"s","Š":"S","ť":"t","Ť":"T","ů":"u","Ů":"U",
    "ž":"z","Ž":"Z","ő":"o","Ő":"O","ű":"u","Ű":"U",
    "ș":"s","Ș":"S","ş":"s","Ş":"S","ț":"t","Ț":"T","ţ":"t","Ţ":"T",
    "ă":"a","Ă":"A","ı":"i","İ":"I","ğ":"g","Ğ":"G",
    "ĵ":"j","Ĵ":"J","œ":"oe","Œ":"OE",
  };
  const toPdfSafe = (raw: string | null | undefined): string => {
    if (!raw) return "";
    let s = String(raw).normalize("NFKC");
    // Strip zero-width, bidi, BOM, soft-hyphen, and C0/C1 controls (keep \t\n\r)
    s = s.replace(
      /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u0080-\u009F\u00AD\u200B-\u200D\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g,
      "",
    );
    // Fold exotic whitespace to plain space
    s = s.replace(/[\u00A0\u2000-\u200A\u202F\u205F\u3000\t]/g, " ");
    // Punctuation normalization
    s = s
      .replace(/[\u2010-\u2015\u2212]/g, "-")
      .replace(/[\u2018\u2019\u201A\u201B\u2032]/g, "'")
      .replace(/[\u201C\u201D\u201E\u201F\u2033\u00AB\u00BB]/g, '"')
      .replace(/\u2026/g, "...")
      .replace(/[\u2022\u2023\u25E6\u2043]/g, "*")
      .replace(/\u00B7/g, ".");
    // Recompose, drop any orphan combining marks that didn't recompose
    s = s.normalize("NFC").replace(/\p{M}/gu, "");
    // Transliterate common EU letters outside Latin-1
    s = s.replace(/[^\x00-\xFF]/g, (ch) => TRANSLIT[ch] ?? ch);
    // Final guard: anything still outside Latin-1 becomes '?'
    s = s.replace(/[^\x00-\xFF]/g, "?");
    // Collapse runs of spaces
    s = s.replace(/ {2,}/g, " ");
    return s;
  };

  const safeName = toPdfSafe(clientName);
  const safeAddress = toPdfSafe(clientAddress || "");
  const safeEmail = toPdfSafe(clientEmail);
  const safeDescription = toPdfSafe(description);

  // Reserve ~75mm on the right for the invoice details block
  const recipientMaxWidth = contentWidth - 75;
  const nameLines: string[] = doc.splitTextToSize(safeName, recipientMaxWidth);
  const addressLines: string[] = safeAddress
    ? doc.splitTextToSize(safeAddress, recipientMaxWidth)
    : [];

  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(L.invoiceRecipient, marginLeft, y);

  // Right-aligned invoice details aligned with the recipient label
  const detailsX = pageWidth - marginRight;
  const detailsY = y;
  doc.text(`${L.invoiceNumber} ${invoiceNumber}`, detailsX, detailsY, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.text(`${L.invoiceDate} ${formatDate(issueDate)}`, detailsX, detailsY + 6, { align: "right" });
  doc.text(`${L.dueDate} ${formatDate(dueDate)}`, detailsX, detailsY + 12, { align: "right" });

  y += 6;
  doc.setFont("helvetica", "normal");
  nameLines.forEach((line: string) => {
    doc.text(line, marginLeft, y);
    y += 5;
  });
  addressLines.forEach((line: string) => {
    doc.text(line, marginLeft, y);
    y += 5;
  });
  doc.text(safeEmail, marginLeft, y);
  y += 12;

  // Ensure title is below the right-side details block as well
  const detailsBottom = detailsY + 12 + 6;
  if (y < detailsBottom) y = detailsBottom;

  // ── Title ──
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(L.invoiceTitle, marginLeft, y);
  y += 10;

  // ── Line items table ──
  const colWidths = [90, 20, 30, 30];
  const headers = [L.description, L.quantity, L.unitPrice, L.total];

  doc.setFillColor(41, 65, 122);
  doc.rect(marginLeft, y - 5, contentWidth, 8, "F");
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(255, 255, 255);
  let colX = marginLeft + 2;
  headers.forEach((h, i) => {
    doc.text(h, colX, y);
    colX += colWidths[i];
  });
  doc.setTextColor(0, 0, 0);
  y += 6;

  doc.setFont("helvetica", "normal");
  colX = marginLeft + 2;
  const fp = (v: number) => formatPrice(v, currency);
  const rowData = [safeDescription, "1", fp(netAmount), fp(netAmount)];
  rowData.forEach((val, i) => {
    doc.text(val, colX, y);
    colX += colWidths[i];
  });
  y += 10;

  doc.setDrawColor(200, 200, 200);
  doc.line(marginLeft, y, pageWidth - marginRight, y);
  y += 8;

  // ── Totals ──
  const totalsX = pageWidth - marginRight - 60;
  doc.setFontSize(10);
  doc.text(L.netAmount, totalsX, y);
  doc.text(fp(netAmount), pageWidth - marginRight, y, { align: "right" });
  y += 6;
  doc.text(L.vat, totalsX, y);
  doc.text(fp(vatAmount), pageWidth - marginRight, y, { align: "right" });
  y += 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(L.totalAmount, totalsX, y);
  doc.text(fp(totalAmount), pageWidth - marginRight, y, { align: "right" });
  y += 15;

  // ── Payment terms ──
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(doc.splitTextToSize(L.paymentTermsLine1, contentWidth), marginLeft, y);
  y += 5;
  if (L.paymentTermsLine2) {
    doc.text(L.paymentTermsLine2, marginLeft, y);
    y += 5;
  }
  y += 7;

  // ── Bank details ──
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(L.bankDetails, marginLeft, y);
  y += 7;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);

  for (const acc of BANK_ACCOUNTS) {
    doc.setFont("helvetica", "bold");
    doc.text(acc.label, marginLeft, y);
    y += 5;
    doc.setFont("helvetica", "normal");
    if (acc.accountHolder) {
      doc.text(`${lang === "de" ? "Inhaber" : "Owner"}: ${acc.accountHolder}`, marginLeft + 5, y);
      y += 5;
    }
    doc.text(`IBAN: ${acc.iban}`, marginLeft + 5, y);
    y += 5;
    if (acc.bic) {
      doc.text(`BIC: ${acc.bic}`, marginLeft + 5, y);
      y += 5;
    }
    if (acc.bank) {
      doc.text(`Bank: ${acc.bank}`, marginLeft + 5, y);
      y += 5;
    }
    if (acc.blz) {
      doc.text(`BLZ: ${acc.blz} | Konto: ${acc.account}`, marginLeft + 5, y);
      y += 5;
    }
    if (acc.sortCode) {
      doc.text(`Sort Code: ${acc.sortCode}`, marginLeft + 5, y);
      y += 5;
    }
    if (acc.accountNumber) {
      doc.text(`Account Number: ${acc.accountNumber}`, marginLeft + 5, y);
      y += 5;
    }
    if (acc.address) {
      doc.text(`Address: ${acc.address}`, marginLeft + 5, y);
      y += 5;
    }
    y += 3;
  }

  return doc.output("arraybuffer") as unknown as Uint8Array;
}

// ── Send email with PDF attachment ─────────────────────────────────
async function sendInvoiceEmail(
  to: string,
  clientName: string,
  monthLabel: string,
  invoiceNumber: string,
  totalAmount: number,
  currency: string,
  pdfBytes: Uint8Array,
  lang: Lang,
): Promise<{ ok: boolean; error?: string }> {
  if (!RESEND_API_KEY) {
    console.error("RESEND_API_KEY_ABMEDIA not configured");
    return { ok: false, error: "RESEND_API_KEY_ABMEDIA not configured" };
  }
  const formattedPrice = formatPrice(totalAmount, currency);
  const pdfLen = pdfBytes instanceof Uint8Array ? pdfBytes.length : (pdfBytes as unknown as ArrayBuffer).byteLength;
  if (!pdfLen || pdfLen < 1000) {
    console.error(`PDF for ${invoiceNumber} is empty (${pdfLen} bytes) – not sending`);
    return { ok: false, error: `Empty PDF (${pdfLen} bytes)` };
  }
  const base64Pdf = bytesToBase64(pdfBytes);
  const E = EMAIL_TRANSLATIONS[lang];

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1a1a1a;">${E.subject(invoiceNumber, monthLabel, formattedPrice)}</h2>
      <p>${E.greeting(clientName)}</p>
      <p>${E.body(monthLabel)}</p>
      <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #666;">${E.invoiceNumberLabel}</td><td style="padding: 8px 0; font-weight: bold;">${invoiceNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">${E.periodLabel}</td><td style="padding: 8px 0; font-weight: bold;">${monthLabel}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">${E.amountLabel}</td><td style="padding: 8px 0; font-weight: bold; font-size: 18px; color: #1e3a5f;">${formattedPrice}</td></tr>
        </table>
      </div>
      <p>${E.attachmentNote}</p>
      <p>${E.paymentRequest}</p>
      <p>${E.questionsNote}</p>
      <br/><p>${E.closing}<br/><strong>Media Marketing</strong><br/><a href="mailto:invoice@mediaamarketing.com">invoice@mediaamarketing.com</a></p>
    </div>`;

  try {
    const res = await resendFetchWithRetry({
      from: "Media Marketing <noreply@mediaamarketing.com>",
      to: [to],
      subject: E.subject(invoiceNumber, monthLabel, formattedPrice),
      html,
      attachments: [{ filename: `${invoiceNumber}.pdf`, content: base64Pdf }],
    });
    if (!res.ok) {
      const body = await res.text();
      const errMsg = `HTTP ${res.status}: ${body.slice(0, 500)}`;
      console.error("Resend error:", errMsg);
      return { ok: false, error: errMsg };
    }
    return { ok: true };
  } catch (err: any) {
    const errMsg = String(err?.message || err);
    console.error("Email send error:", errMsg);
    return { ok: false, error: errMsg };
  }
}

// ── Send team notifications via single BCC email (Resend-friendly) ─
async function sendTeamNotifications(
  clientName: string,
  monthLabel: string,
  amount: number,
  currency: string,
  invoiceNumber: string,
  pdfBase64?: string,
): Promise<number> {
  const formattedPrice = formatPrice(amount, currency);
  const subject = `Monatliche Rechnung gesendet – ${clientName} – ${monthLabel} – ${invoiceNumber}`;
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #1a1a1a;">Monatliche Rechnung automatisch versendet</h2>
      <p>Folgende Rechnung wurde automatisch erstellt und an den Kunden gesendet:</p>
      <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 8px 0; color: #666;">Kunde:</td><td style="padding: 8px 0; font-weight: bold;">${clientName}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Rechnung Nr.:</td><td style="padding: 8px 0; font-weight: bold;">${invoiceNumber}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Zeitraum:</td><td style="padding: 8px 0; font-weight: bold;">${monthLabel}</td></tr>
          <tr><td style="padding: 8px 0; color: #666;">Betrag:</td><td style="padding: 8px 0; font-weight: bold; font-size: 18px; color: #1e3a5f;">${formattedPrice}</td></tr>
        </table>
      </div>
      <p style="color: #666; font-size: 14px;">Dies ist eine automatische Benachrichtigung des Monatspakete-Systems.</p>
    </div>`;

  // Single Resend call with BCC list — 1 API call instead of 12
  try {
    const res = await resendFetchWithRetry({
      from: "Media Marketing <noreply@mediaamarketing.com>",
      to: ["invoice@mediaamarketing.com"],
      bcc: TEAM_EMAILS.filter((e) => e !== "invoice@mediaamarketing.com"),
      subject,
      html,
      ...(pdfBase64 ? { attachments: [{ filename: `${invoiceNumber}.pdf`, content: pdfBase64 }] } : {}),
    });
    if (!res.ok) {
      console.error("Team notification failed:", await res.text());
      return 0;
    }
    return TEAM_EMAILS.length;
  } catch (err) {
    console.error("Team notification error:", err);
    return 0;
  }
}

// ── Create in-app notifications (stays in German) ──────────────────
async function createTeamNotifications(
  supabase: any,
  clientName: string,
  monthLabel: string,
  amount: number,
  currency: string,
  invoiceNumber: string,
) {
  const formattedPrice = formatPrice(amount, currency);
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id")
    .neq("role", "client");

  if (!profiles || profiles.length === 0) return;

  const notifications = profiles.map((p: any) => ({
    user_id: p.id,
    title: "Monatliche Rechnung gesendet",
    message: `Rechnung ${invoiceNumber} an ${clientName} für ${monthLabel} gesendet — ${formattedPrice}`,
    type: "payment_reminder",
  }));

  await supabase.from("notifications").insert(notifications);
}

// ── Main handler ───────────────────────────────────────────────────
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  let runId: string | null = null;
  const startedAtMs = Date.now();
  let supabase: any = null;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    supabase = createClient(supabaseUrl, serviceRoleKey);

    const url = new URL(req.url);
    const contractIdFilter = url.searchParams.get("contract_id");
    const triggerSource = url.searchParams.get("trigger") || (contractIdFilter ? "manual" : "cron");

    // Automatic runs never email clients at weekends; the daily catch-up sends on Monday.
    if (triggerSource !== "manual" && isCompanyWeekend()) {
      console.log(`Weekend (Europe/Sarajevo) - skipping ${triggerSource} run`);
      return new Response(JSON.stringify({ skipped: "weekend" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }


    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    console.log(`Processing monthly installments for ${currentMonth + 1}/${currentYear}${contractIdFilter ? ` (single contract: ${contractIdFilter})` : ""}`);

    // Create run row
    const { data: runRow } = await supabase
      .from("monthly_cron_runs")
      .insert({ trigger: triggerSource, status: "running" })
      .select("id")
      .single();
    runId = runRow?.id ?? null;

    let contractsQuery = supabase.from("monthly_contracts").select("*").eq("status", "active");
    if (contractIdFilter) contractsQuery = contractsQuery.eq("id", contractIdFilter);
    const { data: contracts, error: contractsError } = await contractsQuery;

    if (contractsError) throw new Error(`Error fetching contracts: ${contractsError.message}`);

    if (!contracts || contracts.length === 0) {
      if (runId) await supabase.from("monthly_cron_runs").update({
        status: "completed", finished_at: new Date().toISOString(), notes: "No active contracts",
      }).eq("id", runId);
      return new Response(JSON.stringify({ message: "No active contracts" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let processed = 0;
    let emailsSent = 0;
    let teamEmailsSent = 0;
    let invoicesCreated = 0;
    let errorsCount = 0;

    const logResult = async (params: {
      contract_id: string; client_name: string; month_label: string;
      status: string; reason?: string; invoice_id?: string | null; error_detail?: string;
    }) => {
      if (!runId) return;
      try {
        await supabase.from("monthly_cron_contract_results").insert({ run_id: runId, ...params });
      } catch (e) {
        console.error("Failed to log result:", e);
      }
    };

    let handedOff = false;
    for (const contract of contracts) {
      if (shouldHandOff(startedAtMs, Date.now(), Boolean(contractIdFilter))) {
        handedOff = true;
        break;
      }
      try {
        // Stripe subscriptions bill themselves (recorded by stripe-webhook) — never also send a bank-transfer invoice.
        if (stripeBillsContract(contract.payment_method, contract.stripe_status)) {
          await logResult({ contract_id: contract.id, client_name: contract.client_name,
            month_label: `${currentMonth + 1}/${currentYear}`, status: "skipped", reason: "Billed by Stripe subscription" });
          continue;
        }
        const lang = detectLanguageFromAddress(contract.company_address);
        const monthLabel = `${MONTH_NAMES[lang][currentMonth]} ${currentYear}`;
        const germanMonthLabel = `${MONTH_NAMES["de"][currentMonth]} ${currentYear}`;

        let { data: existing } = await supabase
          .from("monthly_installments")
          .select("id, email_sent, invoice_id")
          .eq("contract_id", contract.id)
          .eq("month_label", monthLabel)
          .maybeSingle();

        if (!existing && monthLabel !== germanMonthLabel) {
          const { data: existingDe } = await supabase
            .from("monthly_installments")
            .select("id, email_sent, invoice_id")
            .eq("contract_id", contract.id)
            .eq("month_label", germanMonthLabel)
            .maybeSingle();
          existing = existingDe;
        }

        if (existing) {
          if (existing.email_sent) {
            await logResult({
              contract_id: contract.id, client_name: contract.client_name,
              month_label: monthLabel, status: "already_sent", reason: "Email already marked as sent",
              invoice_id: existing.invoice_id,
            });
            continue;
          }

          let invoiceNumber = "";
          let invoiceId = existing.invoice_id;
          if (!invoiceId) {
            const clientId = await findOrCreateClient(supabase, contract);
            const dueDate = computeDueDate(new Date().toISOString().split("T")[0], `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-15`);
            const inv = await createInvoice(supabase, clientId, contract, monthLabel, dueDate, lang);
            invoiceId = inv.invoiceId;
            invoiceNumber = inv.invoiceNumber;
            invoicesCreated++;
            await supabase.from("monthly_installments").update({ invoice_id: invoiceId }).eq("id", existing.id);
          } else {
            const { data: invData } = await supabase.from("invoices").select("invoice_number").eq("id", invoiceId).single();
            invoiceNumber = invData?.invoice_number || "N/A";
          }

          const totalAmount = contract.monthly_amount;
          const contractVatRate = contract.vat_enabled ? (contract.vat_rate || 0) : 0;
          const netAmount = contractVatRate > 0 ? Math.round((totalAmount / (1 + contractVatRate)) * 100) / 100 : totalAmount;
          const vatAmount = contractVatRate > 0 ? Math.round((totalAmount - netAmount) * 100) / 100 : 0;
          const description = INVOICE_DB_TEXT[lang].lineDescription(contract.description, monthLabel);
          const dueDate = computeDueDate(new Date().toISOString().split("T")[0], `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-15`);

          const pdfBytes = generateInvoicePDF(
            invoiceNumber, new Date().toISOString().split("T")[0], dueDate,
            contract.client_name, contract.company_address, contract.client_email,
            description, netAmount, vatAmount, totalAmount, contract.currency || "EUR", lang, await getLogoDataUrl(),
          );

          const result = await sendInvoiceEmail(
            contract.client_email, contract.client_name, monthLabel,
            invoiceNumber, totalAmount, contract.currency || "EUR", pdfBytes, lang,
          );
          if (result.ok) {
            await supabase.from("monthly_installments")
              .update({ email_sent: true, email_sent_at: new Date().toISOString() })
              .eq("id", existing.id);
            emailsSent++;

            const teamPdfBase64 = bytesToBase64(pdfBytes);
            // Pause between client email and team copy to stay under Resend's 2 req/sec ceiling
            await sleep(INTER_EMAIL_DELAY_MS);
            const teamSent = await sendTeamNotifications(contract.client_name, monthLabel, totalAmount, contract.currency || "EUR", invoiceNumber, teamPdfBase64);
            teamEmailsSent += teamSent;
            await createTeamNotifications(supabase, contract.client_name, monthLabel, totalAmount, contract.currency || "EUR", invoiceNumber);
            await logResult({
              contract_id: contract.id, client_name: contract.client_name,
              month_label: monthLabel, status: "sent", invoice_id: invoiceId,
            });
          } else {
            errorsCount++;
            await logResult({
              contract_id: contract.id, client_name: contract.client_name,
              month_label: monthLabel, status: "failed",
              reason: "Resend client email failed", invoice_id: invoiceId,
              error_detail: result.error,
            });
          }
          // Longer delay between contracts to avoid Resend rate limits (2 req/sec)
          await sleep(INTER_CONTRACT_DELAY_MS);
          continue;
        }

        // ── New installment ──
        const startDate = new Date(contract.start_date);
        const monthNumber = (currentYear - startDate.getFullYear()) * 12 + (currentMonth - startDate.getMonth()) + 1;

        if (monthNumber < 1 || monthNumber > contract.duration_months) {
          if (monthNumber > contract.duration_months) {
            await supabase.from("monthly_contracts").update({ status: "completed" }).eq("id", contract.id);
          }
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "skipped",
            reason: monthNumber < 1 ? "Contract not yet started" : "Contract duration ended",
          });
          continue;
        }

        // Respect billing interval (e.g. 12 = yearly): only bill in billing months.
        const billingFrequency = Math.max(1, Number(contract.billing_frequency) || 1);
        if ((monthNumber - 1) % billingFrequency !== 0) {
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "skipped",
            reason: `Not a billing month (every ${billingFrequency} months)`,
          });
          continue;
        }

        // Duplicate guard: any non-cancelled invoice for same client email + amount in this billing period.
        if (contract.client_email) {
          const periodStart = new Date(Date.UTC(currentYear, currentMonth - (billingFrequency - 1), 1)).toISOString();
          const { data: dupes } = await supabase
            .from("invoices")
            .select("id, invoice_number")
            .ilike("bill_to_email", contract.client_email.trim())
            .eq("total_amount", contract.monthly_amount)
            .neq("status", "cancelled")
            .gte("created_at", periodStart)
            .limit(1);
          if (dupes && dupes.length > 0 && billingFrequency > 1) {
            await logResult({
              contract_id: contract.id, client_name: contract.client_name,
              month_label: monthLabel, status: "skipped",
              reason: `Already invoiced this period (${dupes[0].invoice_number})`, invoice_id: dupes[0].id,
            });
            continue;
          }
        }

        // Claim the month first (installment row), so two overlapping runs can't both bill it.
        const installmentDue = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-01`;
        const { data: newInstallment, error: insertError } = await supabase
          .from("monthly_installments")
          .insert({
            contract_id: contract.id, month_label: monthLabel, month_number: monthNumber,
            due_date: installmentDue,
            amount: contract.monthly_amount, currency: contract.currency,
            payment_status: "unpaid", client_name: contract.client_name,
            client_email: contract.client_email, website: contract.website, invoice_id: null,
          })
          .select()
          .single();

        if (insertError?.code === "23505") {
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "skipped", reason: "Month already claimed by another run",
          });
          continue;
        }
        if (insertError) {
          errorsCount++;
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "failed",
            reason: "Installment insert error", error_detail: insertError.message,
          });
          continue;
        }

        const { data: claims } = await supabase
          .from("monthly_installments")
          .select("id")
          .eq("contract_id", contract.id)
          .eq("due_date", installmentDue)
          .order("created_at", { ascending: true })
          .order("id", { ascending: true });
        if (claims && claims.length > 1 && claims[0].id !== newInstallment.id) {
          await supabase.from("monthly_installments").delete().eq("id", newInstallment.id);
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "skipped", reason: "Duplicate run - month already claimed",
          });
          continue;
        }

        const clientId = await findOrCreateClient(supabase, contract);
        const dueDate = computeDueDate(new Date().toISOString().split("T")[0], `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-15`);
        const { invoiceId, invoiceNumber, issueDate } = await createInvoice(supabase, clientId, contract, monthLabel, dueDate, lang);
        invoicesCreated++;
        await supabase.from("monthly_installments").update({ invoice_id: invoiceId }).eq("id", newInstallment.id);
        processed++;

        const totalAmount = contract.monthly_amount;
        const contractVatRate = contract.vat_enabled ? (contract.vat_rate || 0) : 0;
        const netAmount = contractVatRate > 0 ? Math.round((totalAmount / (1 + contractVatRate)) * 100) / 100 : totalAmount;
        const vatAmount = contractVatRate > 0 ? Math.round((totalAmount - netAmount) * 100) / 100 : 0;
        const description = INVOICE_DB_TEXT[lang].lineDescription(contract.description, monthLabel);

        const pdfBytes = generateInvoicePDF(
          invoiceNumber, issueDate, dueDate,
          contract.client_name, contract.company_address, contract.client_email,
          description, netAmount, vatAmount, totalAmount, contract.currency || "EUR", lang, await getLogoDataUrl(),
        );

        const result = await sendInvoiceEmail(
          contract.client_email, contract.client_name, monthLabel,
          invoiceNumber, totalAmount, contract.currency || "EUR", pdfBytes, lang,
        );

        if (result.ok && newInstallment) {
          await supabase.from("monthly_installments")
            .update({ email_sent: true, email_sent_at: new Date().toISOString() })
            .eq("id", newInstallment.id);
          emailsSent++;

          const newTeamPdfBase64 = bytesToBase64(pdfBytes);
          // Pause between client email and team copy to stay under Resend's 2 req/sec ceiling
          await sleep(INTER_EMAIL_DELAY_MS);
          const teamSent = await sendTeamNotifications(contract.client_name, monthLabel, totalAmount, contract.currency || "EUR", invoiceNumber, newTeamPdfBase64);
          teamEmailsSent += teamSent;
          await createTeamNotifications(supabase, contract.client_name, monthLabel, totalAmount, contract.currency || "EUR", invoiceNumber);
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "sent", invoice_id: invoiceId,
          });
        } else {
          errorsCount++;
          await logResult({
            contract_id: contract.id, client_name: contract.client_name,
            month_label: monthLabel, status: "failed",
            reason: "Resend client email failed", invoice_id: invoiceId,
            error_detail: result.error,
          });
        }
        // Longer delay between contracts to avoid Resend rate limits (2 req/sec)
        await sleep(INTER_CONTRACT_DELAY_MS);
      } catch (contractErr) {
        errorsCount++;
        console.error(`Error processing contract ${contract.id} (${contract.client_name}):`, contractErr);
        await logResult({
          contract_id: contract.id, client_name: contract.client_name,
          month_label: `${MONTH_NAMES["de"][currentMonth]} ${currentYear}`,
          status: "failed", reason: "Unhandled exception",
          error_detail: String(contractErr?.message || contractErr),
        });
        continue;
      }
    }

    console.log(`Processed ${processed} installments, created ${invoicesCreated} invoices, sent ${emailsSent} client emails, ${teamEmailsSent} team emails, ${errorsCount} errors`);

    if (handedOff) {
      // Continue in a fresh run: already-sent months are skipped there, so nobody is billed twice.
      const hop = Number(url.searchParams.get("hop") || "0") + 1;
      if (hop <= 10) {
        fetch(`${supabaseUrl}/functions/v1/generate-monthly-installments?trigger=${encodeURIComponent(triggerSource)}&hop=${hop}`, {
          method: "POST", headers: { Authorization: `Bearer ${serviceRoleKey}` },
        }).catch((e) => console.error("Hand-off to next batch failed:", e));
        await sleep(1500);
      } else {
        console.error("Hand-off limit reached; daily catch-up will finish the rest");
      }
    }

    if (runId) {
      await supabase.from("monthly_cron_runs").update({
        notes: handedOff ? "Time limit reached - continued in a new run" : null,
        status: errorsCount > 0 ? "completed_with_errors" : "completed",
        finished_at: new Date().toISOString(),
        contracts_total: contracts.length,
        processed, invoices_created: invoicesCreated,
        client_emails_sent: emailsSent, team_emails_sent: teamEmailsSent,
        errors_count: errorsCount,
      }).eq("id", runId);
    }

    return new Response(
      JSON.stringify({ success: true, runId, processed, invoicesCreated, emailsSent, teamEmailsSent, errorsCount }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (error) {
    console.error("Error in generate-monthly-installments:", error);
    if (runId && supabase) {
      await supabase.from("monthly_cron_runs").update({
        status: "failed", finished_at: new Date().toISOString(), notes: String(error?.message || error),
      }).eq("id", runId);
    }
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
