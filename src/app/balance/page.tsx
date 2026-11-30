import type { Metadata } from "next";
import { BalanceView } from "@/components/balance/BalanceView";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { DASHBOARD_LINKS } from "@/lib/nav";
import { getTransactions, getWalletSummary } from "@/lib/services";
import d from "@/components/dashboard.module.css";

export const metadata: Metadata = { title: "رصيد الحساب" };

// صفحة رصيد الحساب (محمية بالـ middleware لما USE_MOCKS=false)
export default async function BalancePage() {
  const [summary, transactions] = await Promise.all([getWalletSummary(), getTransactions()]);

  return (
    <div className={d.page}>
      <Navbar variant="dashboard" links={DASHBOARD_LINKS} />
      <main className={d.pg}>
        <BalanceView summary={summary} transactions={transactions} />
      </main>
      <Footer />
    </div>
  );
}
