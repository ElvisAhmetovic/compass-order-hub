import { Card, CardContent } from "@/components/ui/card";
import { Bell, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";
import { PaymentReminderService } from "@/services/paymentReminderService";
import { useAuth } from "@/context/AuthContext";
import { PaymentRemindersListModal } from "./PaymentRemindersListModal";

interface ReminderStats {
  totalCount: number;
  dueTodayCount: number;
  totalValue: number;
}

export const PaymentReminderCard = () => {
  const [stats, setStats] = useState<ReminderStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { user } = useAuth();

  const fetchStats = async () => {
    if (!user) return;
    
    try {
      setLoading(true);
      const data = await PaymentReminderService.getActiveRemindersStats();
      setStats(data);
    } catch (error) {
      console.error("Error fetching reminder stats:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    // Listen for order changes to refresh
    const handleOrderChange = () => {
      fetchStats();
    };

    window.addEventListener('orderStatusChanged', handleOrderChange);
    return () => {
      window.removeEventListener('orderStatusChanged', handleOrderChange);
    };
  }, [user]);

  const handleReminderUpdated = () => {
    fetchStats();
  };

  if (!user) return null;

  if (loading) {
    return (
      <Card className="border shadow-sm border-warning/30 bg-amber-50/50 dark:bg-warning/20 dark:border-warning">
        <CardContent className="p-6">
          <div className="animate-pulse flex items-center gap-4">
            <div className="h-10 w-10 bg-warning/20 dark:bg-warning/20 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-warning/20 dark:bg-warning/20 rounded w-32 mb-2"></div>
              <div className="h-3 bg-warning/20 dark:bg-warning/20 rounded w-24"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats || stats.totalCount === 0) {
    return null; // Don't show card if no active reminders
  }

  return (
    <>
      <Card 
        className="border shadow-sm border-warning/30 bg-amber-50/50 dark:bg-warning/20 dark:border-warning cursor-pointer hover:bg-warning/50 dark:hover:bg-warning/30 transition-colors"
        onClick={() => setModalOpen(true)}
      >
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-warning/10 dark:bg-warning/50 rounded-full">
              <Bell className="h-6 w-6 text-warning dark:text-warning" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg text-warning-foreground dark:text-warning dark:text-amber-200">
                Payment Reminders
              </h3>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-warning-foreground dark:text-warning dark:text-amber-300">
                <span>
                  {stats.totalCount} {stats.totalCount === 1 ? 'order' : 'orders'} scheduled
                </span>
                {stats.dueTodayCount > 0 && (
                  <span className="font-semibold text-warning-foreground dark:text-warning dark:text-amber-100 bg-warning/20 dark:bg-warning/20 px-2 py-0.5 rounded-full text-xs">
                    {stats.dueTodayCount} due today
                  </span>
                )}
                <span>
                  €{stats.totalValue.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} total
                </span>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 text-warning dark:text-warning" />
          </div>
        </CardContent>
      </Card>

      <PaymentRemindersListModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onReminderUpdated={handleReminderUpdated}
      />
    </>
  );
};
