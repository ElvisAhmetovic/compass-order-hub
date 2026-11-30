import { useState, useEffect } from "react";
import { X, Edit, Building2, MessageSquare, Bell, Mail } from "lucide-react";
import ClientAccessSection from "./ClientAccessSection";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Order, UserRole } from "@/types";
import OrderCollaboration from "./OrderCollaboration";
import OrderActivityTimeline from "./OrderActivityTimeline";
import MultiStatusBadges from "./MultiStatusBadges";
import CompanyInfoSection from "./OrderEditForm/CompanyInfoSection";
import OrderDetailsSection from "./OrderEditForm/OrderDetailsSection";
import EditModeHeader from "./OrderEditForm/EditModeHeader";
import { useOrderEdit } from "./OrderEditForm/useOrderEdit";
import { EmojiReactionBar } from "@/components/reactions/EmojiReactionBar";
import { SelectedInventoryItem } from "./InventoryItemsSelector";
import ScheduleReminderModal from "@/components/orders/ScheduleReminderModal";
import { PaymentReminderService, PaymentReminder } from "@/services/paymentReminderService";
import ClientEmailHistory from "@/components/orders/ClientEmailHistory";
import PaymentRemindersSentTab from "@/components/orders/PaymentRemindersSentTab";
import NotifyClientDialog from "./OrderEditForm/NotifyClientDialog";

interface OrderModalProps {
  order: Order | null;
  open: boolean;
  onClose: () => void;
  userRole: UserRole;
}

const OrderModal = ({ order: orderProp, open, onClose, userRole }: OrderModalProps) => {
  // Local copy so saved edits show immediately (the parent passes a snapshot)
  const [order, setOrder] = useState<Order | null>(orderProp);
  useEffect(() => { setOrder(orderProp); }, [orderProp]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [selectedInventoryItems, setSelectedInventoryItems] = useState<SelectedInventoryItem[]>([]);
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [activeReminder, setActiveReminder] = useState<PaymentReminder | null>(null);

  const [showNotifyClient, setShowNotifyClient] = useState(false);
  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const {
    isEditing,
    editedOrder,
    isSaving,
    validationErrors,
    hasErrors,
    handleEdit,
    handleFieldChange,
    handleSave,
    handleCancel
  } = useOrderEdit(order, handleRefresh, selectedInventoryItems, setSelectedInventoryItems, (saved) => { setOrder(saved); setShowNotifyClient(true); });

  // Fetch existing reminder when modal opens
  useEffect(() => {
    const fetchReminder = async () => {
      if (order && open) {
        const reminder = await PaymentReminderService.getReminderForOrder(order.id);
        setActiveReminder(reminder);
      }
    };
    fetchReminder();
  }, [order, open, refreshTrigger]);

  if (!order) return null;

  const isAdmin = userRole === "admin";

  const getPriorityColor = (priority: string) => {
    const priorityClasses = {
      "low": "bg-priority-low text-white",
      "medium": "bg-priority-medium text-white", 
      "high": "bg-priority-high text-white",
      "urgent": "bg-priority-urgent text-white",
    };
    return priorityClasses[priority.toLowerCase()] || "bg-status-cancelled text-white";
  };

  const formatPriorityDisplay = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  // Clear inventory items when modal closes or order changes
  const handleModalClose = () => {
    setSelectedInventoryItems([]);
    onClose();
  };

  const handleReminderUpdated = async () => {
    setShowReminderModal(false);
    if (order) {
      const reminder = await PaymentReminderService.getReminderForOrder(order.id);
      setActiveReminder(reminder);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleModalClose}>
      <DialogContent 
        className="max-w-6xl h-[90vh] flex flex-col p-0"
        onFocusOutside={(e) => e.preventDefault()}
        onPointerDownOutside={(e) => e.preventDefault()}
      >
        <div className="flex items-center justify-between p-6 border-b shrink-0">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <h2 className="text-xl font-semibold">{order.company_name}</h2>
              <Badge className={getPriorityColor(order.priority || "medium")}>
                {formatPriorityDisplay(order.priority || "medium")}
              </Badge>
            </div>
            <MultiStatusBadges order={order} onRefresh={handleRefresh} />
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon" 
              onClick={() => setShowReminderModal(true)}
              className={activeReminder ? "text-warning border-warning hover:bg-warning/5 dark:hover:bg-warning/20" : ""}
              title={activeReminder ? "Edit reminder" : "Set payment reminder"}
            >
              <Bell className="h-4 w-4" />
            </Button>
            {isAdmin && !isEditing && (
              <Button variant="outline" size="icon" onClick={handleEdit}>
                <Edit className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <Tabs defaultValue="details" className="h-full flex flex-col">
            <TabsList className="mx-6 shrink-0">
              <TabsTrigger value="details">Order Details</TabsTrigger>
              <TabsTrigger value="activity">Activity Timeline</TabsTrigger>
              <TabsTrigger value="collaboration">Collaboration</TabsTrigger>
              <TabsTrigger value="email-history" className="flex items-center gap-1">
                <Mail className="h-4 w-4" />
                Email History
              </TabsTrigger>
              <TabsTrigger value="payment-reminders" className="flex items-center gap-1">
                <Bell className="h-4 w-4" />
                Payment Reminders
              </TabsTrigger>
            </TabsList>

            <TabsContent value="details" className="flex-1 overflow-hidden m-0">
              <div className="h-full flex flex-col">
                {isEditing && (
                  <div className="px-6 py-4 border-b shrink-0">
                    <EditModeHeader
                      isSaving={isSaving}
                      hasErrors={hasErrors}
                      onSave={handleSave}
                      onCancel={handleCancel}
                    />
                  </div>
                )}

                <ScrollArea className="flex-1 px-6 py-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Company Information */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        Company Information
                      </h3>
                      
                      <CompanyInfoSection
                        data={isEditing ? editedOrder : {
                          company_name: order.company_name,
                          company_address: order.company_address || "",
                          contact_email: order.contact_email || "",
                          contact_phone: order.contact_phone || "",
                          company_link: order.company_link || "",
                          price: order.price || 0,
                          currency: order.currency || "EUR",
                          priority: order.priority || "medium"
                        }}
                        errors={validationErrors}
                        isEditing={isEditing}
                        onChange={handleFieldChange}
                      />
                    </div>

                    {/* Order Details */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-medium flex items-center gap-2">
                        <MessageSquare className="h-5 w-5" />
                        Order Details
                      </h3>
                      
                      <OrderDetailsSection
                        order={order}
                        data={isEditing ? {
                          ...editedOrder,
                          assigned_to: editedOrder.assigned_to,
                          description: editedOrder.description
                        } : {
                          company_name: order.company_name,
                          company_address: order.company_address || "",
                          contact_email: order.contact_email || "",
                          contact_phone: order.contact_phone || "",
                          company_link: order.company_link || "",
                          price: order.price || 0,
                          currency: order.currency || "EUR",
                          priority: order.priority || "medium",
                          assigned_to: order.assigned_to || "",
                          description: order.description || ""
                        }}
                        errors={validationErrors}
                        isEditing={isEditing}
                        onChange={handleFieldChange}
                        selectedInventoryItems={selectedInventoryItems}
                        onInventoryItemsChange={setSelectedInventoryItems}
                      />
                    </div>

                    {/* Client Access - Admin Only */}
                    {isAdmin && (
                      <div className="col-span-1 lg:col-span-2 pt-6 border-t border-border">
                        <ClientAccessSection
                          orderId={order.id}
                          companyName={order.company_name}
                          currentClientId={order.client_id || null}
                          onClientLinked={handleRefresh}
                        />
                      </div>
                    )}

                    {/* Emoji Reactions */}
                    <div className="col-span-1 lg:col-span-2 pt-6 border-t border-border">
                      <EmojiReactionBar 
                        entityType="order" 
                        entityId={order.id}
                      />
                    </div>

                    {!isEditing && isAdmin && (
                      <div className="col-span-1 lg:col-span-2">
                        <Button onClick={handleEdit} className="w-full sm:w-auto">
                          <Edit className="h-4 w-4 mr-2" />
                          Bearbeiten
                        </Button>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="activity" className="flex-1 overflow-hidden px-6 pb-6">
              <ScrollArea className="h-full">
                <OrderActivityTimeline orderId={order.id} />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="collaboration" className="flex-1 overflow-hidden px-6 pb-6">
              <ScrollArea className="h-full">
                <OrderCollaboration orderId={order.id} />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="email-history" className="flex-1 overflow-hidden px-6 pb-6">
              <ScrollArea className="h-full">
                <ClientEmailHistory orderId={order.id} />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="payment-reminders" className="flex-1 overflow-hidden px-6 pb-6">
              <ScrollArea className="h-full">
                <PaymentRemindersSentTab orderId={order.id} />
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>

      <ScheduleReminderModal
        open={showReminderModal}
        onOpenChange={setShowReminderModal}
        order={order}
        existingReminder={activeReminder}
        onReminderUpdated={handleReminderUpdated}
      />

      <NotifyClientDialog order={order} open={showNotifyClient} onOpenChange={setShowNotifyClient} />
    </Dialog>
  );
};

export default OrderModal;
