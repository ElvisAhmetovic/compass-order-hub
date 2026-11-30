import { clearOrdersCache } from "@/services/orderService";
import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CheckCircle2, ChevronDown, Info, Loader2, Send } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { OrderPriority, Order } from "@/types";
import { useAuth } from "@/context/AuthContext";
import { OrderService } from "@/services/orderService";
import { supabase } from "@/integrations/supabase/client";
import OrderSearchDropdown from "./OrderSearchDropdown";
import InventoryItemsSelector, { SelectedInventoryItem } from "./InventoryItemsSelector";
import { achievementsService } from "@/services/achievementsService";
import { streaksService } from "@/services/streaksService";
import { activityService } from "@/services/activityService";
import { getCurrencySymbol } from "@/utils/currencyUtils";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

const formSchema = z.object({
  companyName: z.string().min(1, "Company name is required"),
  companyAddress: z.string().optional(),
  contactEmail: z.string().email("Invalid email address"),
  contactPhone: z.string().optional(),
  companyLink: z.string().optional(),
  price: z.coerce.number().min(0, "Price must be a positive number"),
  currency: z.string().default("EUR"),
  priority: z.string().default("medium"),
  description: z.string().optional(),
  internalNotes: z.string().optional(),
  assignedTo: z.string().optional(),
  notificationEmails: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface CreateOrderModalProps {
  open: boolean;
  onClose: () => void;
}

interface User {
  id: string;
  full_name: string;
  email: string;
}

import { NOTIFICATION_EMAIL_LIST } from '@/constants/notificationEmails';

const CreateOrderModal = ({ open, onClose }: CreateOrderModalProps) => {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSendingOffer, setIsSendingOffer] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [selectedInventoryItems, setSelectedInventoryItems] = useState<SelectedInventoryItem[]>([]);
  const [notificationEmails, setNotificationEmails] = useState<string[]>([...NOTIFICATION_EMAIL_LIST]);
  const [sendToClient, setSendToClient] = useState(false);
  const [vatEnabled, setVatEnabled] = useState(false);
  const [vatPercentage, setVatPercentage] = useState(20);
  const [offerLanguage, setOfferLanguage] = useState("en");
  const [additionalEmailsOpen, setAdditionalEmailsOpen] = useState(false);
  const [actionFeedback, setActionFeedback] = useState<{
    action: "order" | "offer";
    status: "working" | "success";
  } | null>(null);

  const isProcessing = isSubmitting || isSendingOffer;

  const waitForSuccessMessage = () => new Promise((resolve) => window.setTimeout(resolve, 1400));

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && !isProcessing) {
      onClose();
    }
  };

  const OFFER_LANGUAGES: { code: string; label: string }[] = [
    { code: "en", label: "English" },
    { code: "de", label: "Deutsch" },
    { code: "nl", label: "Nederlands" },
    { code: "fr", label: "Français" },
    { code: "es", label: "Español" },
    { code: "it", label: "Italiano" },
    { code: "cs", label: "Čeština" },
    { code: "pl", label: "Polski" },
    { code: "sv", label: "Svenska" },
    { code: "no", label: "Norsk" },
    { code: "da", label: "Dansk" },
  ];
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      companyName: "",
      companyAddress: "",
      contactEmail: "",
      contactPhone: "",
      companyLink: "",
      price: 0,
      currency: "EUR",
      priority: "medium",
      description: "",
      internalNotes: "",
      assignedTo: user?.id || "",
      notificationEmails: "",
    },
  });

  // Load available users for assignment
  useEffect(() => {
    const loadUsers = async () => {
      if (!open) return;
      
      setLoadingUsers(true);
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('id, first_name, last_name')
          .order('first_name');
        
        if (error) {
          console.error('Error loading users:', error);
          return;
        }
        
        const formattedUsers = data.map(profile => ({
          id: profile.id,
          full_name: `${profile.first_name} ${profile.last_name}`.trim() || 'Unknown User',
          email: '' // We don't have email in profiles, but keeping the interface
        }));
        
        setUsers(formattedUsers);
      } catch (error) {
        console.error('Error loading users:', error);
      } finally {
        setLoadingUsers(false);
      }
    };
    
    loadUsers();
  }, [open]);

  // Reset form when modal opens and set default assigned user
  useEffect(() => {
    if (open && user) {
      form.setValue('assignedTo', user.id);
      setSelectedInventoryItems([]);
      setNotificationEmails(['']);
      setAdditionalEmailsOpen(false);
      setActionFeedback(null);
    }

    if (!open) {
      setActionFeedback(null);
    }
  }, [open, user, form]);

  // Handle autofill from selected order - only copy company/client information, not order-specific content
  const handleOrderAutofill = (selectedOrder: Order) => {
    // Only copy company/client information and basic settings
    form.setValue('companyName', selectedOrder.company_name);
    form.setValue('companyAddress', selectedOrder.company_address || '');
    form.setValue('contactEmail', selectedOrder.contact_email || '');
    form.setValue('contactPhone', selectedOrder.contact_phone || '');
    form.setValue('companyLink', selectedOrder.company_link || '');
    form.setValue('currency', selectedOrder.currency || 'EUR');
    form.setValue('priority', selectedOrder.priority || 'medium');
    
    // Reset order-specific content to empty for new order
    form.setValue('price', 0);
    form.setValue('description', '');
    form.setValue('internalNotes', '');
    
    // Reset inventory items for new order
    setSelectedInventoryItems([]);
    
    // Reset notification emails for new order
    setNotificationEmails(['']);
    
    toast({
      title: "Company information filled",
      description: `Autofilled company details from: ${selectedOrder.company_name}. You can now add specific details for this new order.`,
    });
  };

  // Validate and format URL
  const formatUrl = (url: string): string => {
    if (!url) return url;
    
    // Remove any existing protocol
    let cleanUrl = url.replace(/^https?:\/\//, '');
    
    // Add https protocol
    return `https://${cleanUrl}`;
  };

  const onSubmit = async (values: FormValues) => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication required",
        description: "You must be logged in to create orders.",
      });
      return;
    }

    setIsSubmitting(true);
    setActionFeedback({ action: "order", status: "working" });
    
    try {
      // Format and validate the company link
      let formattedLink = '';
      if (values.companyLink) {
        formattedLink = formatUrl(values.companyLink);
        console.log('Formatted company link:', formattedLink);
      }

      // Find assigned user name
      const assignedUser = users.find(u => u.id === values.assignedTo);
      const assignedToName = assignedUser?.full_name || (values.assignedTo === user.id ? user.full_name : '');

      // Create order data for Supabase
      const orderData = {
        company_name: values.companyName.trim(),
        contact_email: values.contactEmail.trim(),
        contact_phone: values.contactPhone?.trim() || null,
        company_address: values.companyAddress?.trim() || null,
        company_link: formattedLink || null,
        description: values.description?.trim() || "",
        internal_notes: values.internalNotes?.trim() || null,
        inventory_items: selectedInventoryItems.length > 0 ? JSON.stringify(selectedInventoryItems) : null,
        price: values.price,
        currency: values.currency,
        status: "Created" as const,
        priority: values.priority as OrderPriority,
        created_by: user.id,
        assigned_to: values.assignedTo || user.id,
        assigned_to_name: assignedToName,
      };
      
      console.log('Creating order with data:', orderData);
      
      // Save the new order to Supabase
      clearOrdersCache();
      const { data: orderResult, error: orderError } = await supabase
        .from('orders')
        .insert([orderData])
        .select()
        .single();

      if (orderError) {
        throw orderError;
      }

      console.log('Order created successfully:', orderResult);

      // Sync to Google Sheets immediately after creation
      try {
        const { error: syncError } = await supabase.functions.invoke('sync-order-to-sheets', {
          body: { orderData: orderResult, syncType: 'create' }
        });
        
        if (syncError) {
          console.error('Failed to sync order to Google Sheets:', syncError);
          toast({
            title: "⚠️ Google Sheets Sync Failed",
            description: "Order created but failed to sync to Google Sheets. You can sync manually from Settings.",
            variant: "destructive",
            duration: 5000,
          });
        } else {
          console.log('Order synced to Google Sheets successfully');
          toast({
            title: "✅ Synced to Google Sheets",
            description: "Order has been added to your Google Sheet.",
            duration: 3000,
          });
        }
      } catch (syncError) {
        console.error('Failed to sync order to Google Sheets:', syncError);
        toast({
          title: "⚠️ Google Sheets Sync Failed",
          description: "Order created but failed to sync to Google Sheets. You can sync manually from Settings.",
          variant: "destructive",
          duration: 5000,
        });
      }

      // Check and unlock achievements for the user
      try {
        const newAchievements = await achievementsService.checkAndUnlockAchievements(user.id);
        const updatedStreak = await streaksService.updateStreakOnOrder(user.id);

        // Log new achievements to activity feed
        for (const achievement of newAchievements) {
          const achievementData = achievement.achievement as any;
          if (achievementData) {
            await activityService.logActivity(
              user.id,
              user.full_name || 'User',
              'achievement_unlocked',
              {
                achievementName: achievementData.name,
                achievementIcon: achievementData.icon,
                achievementTier: achievementData.tier,
              }
            );

            toast({
              title: `🎉 Achievement Unlocked: ${achievementData.name}`,
              description: achievementData.description,
              duration: 5000,
            });
          }
        }

        // Log streak milestones to activity feed
        if (updatedStreak.current_streak > 0 && updatedStreak.current_streak % 7 === 0) {
          await activityService.logActivity(
            user.id,
            user.full_name || 'User',
            'streak_milestone',
            {
              streakCount: updatedStreak.current_streak,
            }
          );

          toast({
            title: `🔥 ${updatedStreak.current_streak} Day Streak!`,
            description: "You're on fire! Keep it up!",
            duration: 5000,
          });
        }

        // Show toast for new personal record
        if (updatedStreak.current_streak === updatedStreak.longest_streak && updatedStreak.current_streak > 3) {
          toast({
            title: "🎯 New Personal Record!",
            description: `${updatedStreak.current_streak} days is your longest streak ever!`,
            duration: 5000,
          });
        }

        // Log order creation milestone (every 10th order)
        const { count: totalOrders } = await supabase
          .from('orders')
          .select('*', { count: 'exact', head: true })
          .eq('created_by', user.id)
          .is('deleted_at', null);

        if (totalOrders && totalOrders % 10 === 0) {
          await activityService.logActivity(
            user.id,
            user.full_name || 'User',
            'milestone_reached',
            {
              milestoneCount: totalOrders,
            }
          );
        }
      } catch (achievementError) {
        console.error('Error checking achievements:', achievementError);
        // Don't show error to user, just log it
      }

      // Combine hardcoded emails with any additional valid emails from the form
      const additionalEmails = notificationEmails.filter(email => 
        email.trim() && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ).map(email => email.trim());

      // Always include hardcoded emails, plus any additional emails from the form
      const allEmails = [...NOTIFICATION_EMAIL_LIST, ...additionalEmails];
      
      // Remove duplicates while preserving order
      const uniqueEmails = Array.from(new Set(allEmails));

      console.log('Attempting to send order confirmation emails to:', uniqueEmails);
      
      // Prepare the payload for the edge function
      const emailPayload = {
        orderData: {
          ...orderData,
          id: orderResult.id,
          created_at: orderResult.created_at
        },
        emails: uniqueEmails,
        assignedToName,
        selectedInventoryItems
      };

      console.log('Email payload being sent:', JSON.stringify(emailPayload, null, 2));

      try {
        // Call the edge function using Supabase SDK for proper CORS handling
        console.log('Calling send-order-confirmation edge function...');
        
        const { data: emailResult, error: emailError } = await supabase.functions.invoke('send-order-confirmation', {
          body: emailPayload,
        });

        if (emailError) {
          console.error('Edge function error:', emailError);
          throw emailError;
        }

        console.log('Order confirmation emails sent successfully:', emailResult);

      } catch (emailError: any) {
        console.error('Exception while sending notification emails:', emailError);
        
        // Show detailed error message based on error type
        let errorMessage = 'Unknown error occurred';
        
        if (emailError.message?.includes('RESEND_API_KEY')) {
          errorMessage = 'Email service not configured properly. Please contact administrator.';
        } else if (emailError.message) {
          errorMessage = emailError.message;
        }
        
        console.error('Detailed email error:', errorMessage);
        
        toast({
          variant: "destructive",
          title: "Email sending failed",
          description: `Order was created successfully but confirmation emails could not be sent. Error: ${errorMessage}`,
        });
      }

      // Send branded order created notification to client if opted in
      if (sendToClient && values.contactEmail) {
        try {
          await supabase.functions.invoke('send-order-created-notification', {
            body: {
              clientEmail: values.contactEmail,
              clientName: values.companyName,
              clientPhone: values.contactPhone || '',
              companyName: values.companyName,
              description: values.description || '',
              price: values.price || 0,
              currency: values.currency || 'EUR',
              orderId: orderResult.id,
            },
          });
          console.log('Branded order created notification sent to client');
        } catch (clientError) {
          console.error('Error sending order created notification:', clientError);
        }
      }
      
      setActionFeedback({ action: "order", status: "success" });
      await waitForSuccessMessage();

      form.reset();
      setSelectedInventoryItems([]);
      setNotificationEmails(['']);
      setSendToClient(false);
      setVatEnabled(false);
      setVatPercentage(20);
      onClose();
      
      // Trigger a refresh of the orders list
      window.dispatchEvent(new CustomEvent('orderStatusChanged'));
    } catch (error: any) {
      console.error("Error creating order:", error);
      setActionFeedback(null);
      toast({
        variant: "destructive",
        title: "Error creating order",
        description: error.message || "An error occurred while saving the order. Please try again.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const priorities: OrderPriority[] = ["low", "medium", "high", "urgent"];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent allowOutsideClose={!isProcessing} className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        {actionFeedback ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center px-6 py-10 text-center">
            <DialogHeader className="items-center text-center">
              {actionFeedback.status === "working" ? (
                <Loader2 className="mb-4 h-10 w-10 animate-spin text-primary" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="mb-4 h-12 w-12 text-primary" aria-hidden="true" />
              )}
              <DialogTitle className="text-xl font-semibold text-foreground">
                {actionFeedback.status === "working"
                  ? actionFeedback.action === "order"
                    ? "Creating order..."
                    : "Sending offer..."
                  : actionFeedback.action === "order"
                    ? "Order created successfully"
                    : "Offer sent successfully"}
              </DialogTitle>
              <DialogDescription className="mt-2 max-w-sm text-sm text-muted-foreground">
                {actionFeedback.status === "working"
                  ? actionFeedback.action === "order"
                    ? "Please wait while the order is saved and notifications are prepared."
                    : "Please wait while the offer is saved and sent to the client."
                  : actionFeedback.action === "order"
                    ? "The new order is ready and this window will close automatically."
                    : "The client offer was sent and this window will close automatically."}
              </DialogDescription>
            </DialogHeader>
          </div>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Create New Order</DialogTitle>
              <DialogDescription>Fill in the details below to create a new order</DialogDescription>
            </DialogHeader>
            
            {/* Order Search Dropdown */}
            <div className="mb-4">
              <OrderSearchDropdown 
                onOrderSelect={handleOrderAutofill}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Select an existing order to autofill the form with its information
              </p>
            </div>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Company Information */}
              <div>
                <h3 className="text-base font-medium mb-2">Company Information</h3>
                <p className="text-sm text-muted-foreground mb-4">Fields marked with * are required</p>
                
                <div className="space-y-4">
                  {/* Company Name */}
                  <FormField
                    control={form.control}
                    name="companyName"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-1">
                          <FormLabel className="text-sm">Company Name</FormLabel>
                          <span className="text-destructive">*</span>
                        </div>
                        <FormControl>
                          <Input placeholder="Enter company name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Contact Email */}
                  <FormField
                    control={form.control}
                    name="contactEmail"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-1">
                          <FormLabel className="text-sm">Contact Email</FormLabel>
                          <span className="text-destructive">*</span>
                        </div>
                        <FormControl>
                          <Input type="email" placeholder="Email Address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Company Address */}
                  <FormField
                    control={form.control}
                    name="companyAddress"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-1">
                          <FormLabel className="text-sm">Company Address</FormLabel>
                          <div className="ml-1 tooltip" title="Company's physical address">
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <FormControl>
                          <Input placeholder="Full Address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Contact Phone */}
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-1">
                          <FormLabel className="text-sm">Contact Phone</FormLabel>
                          <div className="ml-1 tooltip" title="International format preferred">
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <FormControl>
                          <Input placeholder="Phone Number (e.g. +43 1234567890)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Company Link */}
                  <FormField
                    control={form.control}
                    name="companyLink"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex items-center gap-1">
                          <FormLabel className="text-sm">Company Link</FormLabel>
                          <div className="ml-1 tooltip" title="Website or social media page">
                            <Info className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </div>
                        <FormControl>
                          <Input 
                            placeholder="example.com or maps.google.com/..." 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                        <p className="text-xs text-muted-foreground mt-1">
                          Enter website URL, Google Maps link, or social media page (https:// will be added automatically)
                        </p>
                      </FormItem>
                    )}
                  />

                  {/* Price and Currency */}
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="price"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-1">
                            <FormLabel className="text-sm">Price</FormLabel>
                            <span className="text-destructive">*</span>
                            <div className="ml-1 tooltip" title="Order price before taxes">
                              <Info className="h-4 w-4 text-muted-foreground" />
                            </div>
                          </div>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="0" 
                              min="0"
                              step="0.01"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                          <p className="text-xs text-muted-foreground mt-1">
                            Enter the total order amount
                          </p>
                        </FormItem>
                      )}
                    />

                    {/* Currency */}
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <div className="flex items-center gap-1">
                            <FormLabel className="text-sm">Currency</FormLabel>
                            <span className="text-destructive">*</span>
                          </div>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="EUR">EUR (€)</SelectItem>
                              <SelectItem value="USD">USD ($)</SelectItem>
                              <SelectItem value="GBP">GBP (£)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* VAT Toggle */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={vatEnabled}
                          onCheckedChange={setVatEnabled}
                        />
                        <span className="text-sm font-medium">Enable VAT</span>
                      </div>
                      {vatEnabled && (
                        <div className="flex items-center gap-2">
                          <label className="text-sm text-muted-foreground">VAT %</label>
                          <Input
                            type="number"
                            min={0}
                            max={100}
                            step={0.5}
                            value={vatPercentage}
                            onChange={(e) => setVatPercentage(Number(e.target.value))}
                            className="w-20 h-8 text-sm"
                          />
                        </div>
                      )}
                    </div>
                    {vatEnabled && (() => {
                      const gross = Number(form.watch('price') || 0);
                      const net = Math.round((gross / (1 + vatPercentage / 100)) * 100) / 100;
                      const vat = Math.round((gross - net) * 100) / 100;
                      const sym = getCurrencySymbol(form.watch('currency'));
                      return (
                        <div className="rounded-md border border-border bg-muted/50 p-3 text-sm space-y-1">
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Net Price</span>
                            <span>{sym}{net.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">VAT ({vatPercentage}%)</span>
                            <span>{sym}{vat.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-medium border-t border-border pt-1">
                            <span>Total (price entered)</span>
                            <span>{sym}{gross.toFixed(2)}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Priority */}
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">Priority</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {priorities.map((priority) => (
                              <SelectItem key={priority} value={priority}>
                                {priority.charAt(0).toUpperCase() + priority.slice(1)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-1">
                          Set the priority level for this order
                        </p>
                      </FormItem>
                    )}
                  />

                  {/* Assign To */}
                  <FormField
                    control={form.control}
                    name="assignedTo"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm">Assign To</FormLabel>
                        <Select 
                          onValueChange={field.onChange} 
                          value={field.value}
                          disabled={loadingUsers}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder={loadingUsers ? "Loading users..." : "Select user to assign"} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {users.map((assignUser) => (
                              <SelectItem key={assignUser.id} value={assignUser.id}>
                                {assignUser.full_name}
                                {assignUser.id === user?.id && " (You)"}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground mt-1">
                          Order will be assigned to the selected user (defaults to you)
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Right Column - Inventory & Descriptions */}
              <div className="space-y-4">
                {/* Inventory Items Section */}
                <InventoryItemsSelector
                  selectedItems={selectedInventoryItems}
                  onItemsChange={setSelectedInventoryItems}
                  className="w-full"
                />

                {/* Client-facing Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-1">
                        <FormLabel className="text-sm">Client Description</FormLabel>
                        <div className="ml-1 tooltip" title="This description will appear in proposals and invoices">
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                      <FormControl>
                        <Textarea 
                          placeholder={`Description that will be visible to clients in proposals/invoices...

Example formatting:
1. First item or step
2. Second item or step
3. Third item or step

Key features:
• Feature one
• Feature two
• Feature three

Additional details in new paragraphs...`}
                          className="min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1">
                        This description will be included in proposals and invoices. Use line breaks for better formatting. Press Enter twice for new paragraphs.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Internal Notes */}
                <FormField
                  control={form.control}
                  name="internalNotes"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center gap-1">
                        <FormLabel className="text-sm">Internal Notes</FormLabel>
                        <div className="ml-1 tooltip" title="These notes are for internal use only">
                          <Info className="h-4 w-4 text-muted-foreground" />
                        </div>
                      </div>
                      <FormControl>
                        <Textarea 
                          placeholder={`Internal notes and comments (not visible to clients)...

Example formatting:
1. First priority task
2. Second priority task
3. Follow-up needed

Notes:
• Client prefers email contact
• Payment terms: Net 30
• Special requirements noted

Additional internal comments...`}
                          className="min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <p className="text-xs text-muted-foreground mt-1">
                        These notes are for internal use only and won't appear in proposals or invoices. Use line breaks for better formatting. Press Enter twice for new paragraphs.
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Email Notifications */}
                <Collapsible open={additionalEmailsOpen} onOpenChange={setAdditionalEmailsOpen}>
                  <CollapsibleTrigger asChild>
                    <Button type="button" variant="outline" className="w-full justify-between">
                      <span className="flex items-center gap-2">
                        Additional Email Notifications
                        <Info className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                      </span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${additionalEmailsOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="space-y-3 pt-3">
                    <p className="text-xs text-muted-foreground">
                      Anyone added here receives the order confirmation email. Internal notes are only included for internal team addresses.
                    </p>
                    <div className="rounded-md bg-muted p-3">
                      <p className="mb-2 text-xs font-medium text-muted-foreground">Default team emails (always included):</p>
                      <div className="space-y-1">
                        {NOTIFICATION_EMAIL_LIST.map((email) => (
                          <p key={email} className="text-xs text-muted-foreground">• {email}</p>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {notificationEmails.map((email, index) => (
                        <div key={index} className="flex gap-2">
                          <Input
                            type="email"
                            aria-label={`Additional email ${index + 1}`}
                            placeholder="additional-email@example.com"
                            value={email}
                            onChange={(event) => {
                              const newEmails = [...notificationEmails];
                              newEmails[index] = event.target.value;
                              setNotificationEmails(newEmails);
                            }}
                            className="flex-1"
                          />
                          {notificationEmails.length > 1 && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setNotificationEmails(notificationEmails.filter((_, emailIndex) => emailIndex !== index))}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      ))}
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setNotificationEmails([...notificationEmails, ""])}
                        className="w-full"
                      >
                        Add Additional Email
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Order confirmation always goes to the default team emails, plus any additional addresses entered here.
                    </p>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </div>

            <div className="flex flex-wrap items-start justify-end gap-2 pt-4">
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isSubmitting || isSendingOffer}>Cancel</Button>
              </DialogClose>
              <Button
                type="button"
                variant="secondary"
                disabled={isSubmitting || isSendingOffer}
                onClick={async () => {
                  const valid = await form.trigger();
                  if (!valid) {
                    toast({ variant: "destructive", title: "Please fill all required fields" });
                    return;
                  }
                  if (!user) {
                    toast({ variant: "destructive", title: "You must be logged in" });
                    return;
                  }
                   const values = form.getValues();
                   // The price entered is the gross total the client pays.
                   const grossPrice = Number(values.price || 0);
                   const netPrice = vatEnabled
                     ? Math.round((grossPrice / (1 + vatPercentage / 100)) * 100) / 100
                     : grossPrice;
                   setIsSendingOffer(true);
                   setActionFeedback({ action: "offer", status: "working" });
                   // Offers stay valid for 30 days from the moment they are sent
                   const offerExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
                  try {
                    // First insert the offer into the database to get the offerId
                    const { data: offerData, error: dbErr } = await supabase.from('offers').insert({
                      client_name: values.companyName.trim(),
                      client_email: values.contactEmail.trim(),
                      client_phone: values.contactPhone?.trim() || null,
                      client_address: values.companyAddress?.trim() || null,
                      company_name: values.companyName.trim(),
                      description: values.description?.trim() || null,
                      price: grossPrice,
                      currency: values.currency,
                      sent_by: user.id,
                      sent_by_name: user.full_name || 'Unknown',
                      order_data: {
                        companyLink: values.companyLink,
                        priority: values.priority,
                        internalNotes: values.internalNotes,
                        vatEnabled,
                        vatPercentage: vatEnabled ? vatPercentage : 0,
                        netPrice,
                      },
                      expires_at: offerExpiresAt,
                    } as any).select().single();
                    if (dbErr) {
                      console.error('Error saving offer:', dbErr);
                      throw dbErr;
                    }

                    // Now send the offer email with the offerId for the confirmation link
                    const { error: emailErr } = await supabase.functions.invoke('send-offer-email', {
                      body: {
                        clientEmail: values.contactEmail.trim(),
                        clientName: values.companyName.trim(),
                        clientPhone: values.contactPhone?.trim() || '',
                        clientAddress: values.companyAddress?.trim() || '',
                        companyName: values.companyName.trim(),
                        description: values.description?.trim() || '',
                        price: grossPrice,
                        currency: values.currency,
                        senderName: user.full_name || 'Media Marketing',
                        offerId: offerData.id,
                        language: offerLanguage,
                        vatRate: vatEnabled ? vatPercentage : 0,
                        netPrice,
                        expiresAt: offerExpiresAt,
                      },
                    });
                    if (emailErr) throw emailErr;

                    // Sync offer company data to companies table for autofill
                    try {
                      const { SupabaseCompanySyncService } = await import('@/services/supabaseCompanySyncService');
                      await SupabaseCompanySyncService.syncOrderCompany({
                        company_name: values.companyName.trim(),
                        contact_email: values.contactEmail.trim(),
                        contact_phone: values.contactPhone?.trim() || null,
                        company_address: values.companyAddress?.trim() || null,
                        company_link: values.companyLink || null,
                      } as any);
                    } catch (syncErr) {
                      console.error('Failed to sync offer company for autofill:', syncErr);
                    }

                    setActionFeedback({ action: "offer", status: "success" });
                    await waitForSuccessMessage();

                    form.reset();
                    setSelectedInventoryItems([]);
                    setNotificationEmails(['']);
                    onClose();
                  } catch (err: any) {
                    console.error('Error sending offer:', err);
                    setActionFeedback(null);
                    toast({ variant: "destructive", title: "Failed to send offer", description: err.message });
                  } finally {
                    setIsSendingOffer(false);
                  }
                }}
              >
                <Send className="h-4 w-4 mr-2" />
                {isSendingOffer ? "Sending..." : "Send Offer"}
              </Button>
              <div className="flex flex-col items-center gap-1">
                <Select value={offerLanguage} onValueChange={setOfferLanguage} disabled={isSendingOffer}>
                  <SelectTrigger className="h-9 w-[160px]">
                    <SelectValue placeholder="Language" />
                  </SelectTrigger>
                  <SelectContent>
                    {OFFER_LANGUAGES.map((lang) => (
                      <SelectItem key={lang.code} value={lang.code}>{lang.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs text-muted-foreground">Offer language</span>
              </div>
              <Button type="submit" disabled={isSubmitting || isSendingOffer}>
                {isSubmitting ? "Creating..." : "Create Order"}
              </Button>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <label htmlFor="send-to-client-create" className="text-sm font-medium">
                  Send notification to client
                </label>
                <p className="text-xs text-muted-foreground">
                  The client will receive an email about this new order
                </p>
              </div>
              <Switch
                id="send-to-client-create"
                checked={sendToClient}
                onCheckedChange={setSendToClient}
              />
            </div>
              </form>
            </Form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateOrderModal;
