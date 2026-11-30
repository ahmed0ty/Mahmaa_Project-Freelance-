"use client";

import { useMemo, useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api/client";
import { formatUSD } from "@/lib/format";
import { topUpWallet } from "@/lib/services";
import type { Transaction, TransactionType, WalletSummary } from "@/lib/types";
import { Icon } from "@/components/Icon";
import d from "@/components/dashboard.module.css";
import styles from "./balance.module.css";

const TYPE_LABELS: Record<TransactionType, string> = {
  top_up: "إضافة رصيد",
  vip_fee: "رسوم VIP",
  withdrawal: "سحب أرباح",
  project_end: "إنهاء مشروع",
  project_start_fee: "رسوم بدء مشروع",
};

type Tab = "transactions" | "invoices";

export function BalanceView({ summary, transactions }: { summary: WalletSummary; transactions: Transaction[] }) {
  const [tab, setTab] = useState<Tab>("transactions");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [types, setTypes] = useState<Set<TransactionType>>(() => new Set());
  const [topUpOpen, setTopUpOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visible = useMemo(() => {
    const fromTs = from ? new Date(from).getTime() : -Infinity;
    const toTs = to ? new Date(to).getTime() + 86_399_999 : Infinity;
    return transactions.filter((t) => {
      const ts = new Date(t.createdAt).getTime();
      if (ts < fromTs || ts > toTs) return false;
      if (types.size > 0 && !types.has(t.type)) return false;
      return true;
    });
  }, [transactions, from, to, types]);

  function toggleType(t: TransactionType) {
    setTypes((prev) => {
      const next = new Set(prev);
      if (next.has(t)) next.delete(t);
      else next.add(t);
      return next;
    });
  }

  async function onTopUp(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const checkoutUrl = await topUpWallet(Number(amount));
      if (checkoutUrl) {
        window.location.assign(checkoutUrl);
        return;
      }
      setAmount("");
      setTopUpOpen(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "تعذّر شحن الرصيد، حاول مرة أخرى.");
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <div className={d.headRow}>
        <div>
          <div className={d.crumb}>الرئيسية</div>
          <h1 className={d.h1}>رصيد الحساب</h1>
        </div>
        <button type="button" className={`${d.btn} ${d.btnDark}`} onClick={() => setTopUpOpen((o) => !o)} aria-expanded={topUpOpen}>
          <Icon name="plus" size={16} style={{ color: "#fff" }} />
          شحن الرصيد
        </button>
      </div>

      {topUpOpen && (
        <form className={d.panel} onSubmit={onTopUp} aria-label="شحن الرصيد">
          <label htmlFor="topup-amount" className={d.label}>المبلغ بالدولار</label>
          <div className={styles.topUpRow}>
            <input id="topup-amount" type="number" min={1} step="1" inputMode="numeric" className={d.input} value={amount} onChange={(e) => setAmount(e.target.value)} required />
            <button type="submit" className={`${d.btn} ${d.btnPri}`} disabled={pending}>
              {pending ? "جارٍ الشحن…" : "تأكيد الشحن"}
            </button>
          </div>
          {error && <p role="alert" className={styles.error}>{error}</p>}
        </form>
      )}

      <div className={styles.stats}>
        <div className={`${styles.stat} ${styles.statDark}`}>
          <span className={styles.lbDark}>الرصيد الكلي</span>
          <b className={styles.valDark}>{formatUSD(summary.totalUSD)}</b>
          <span className={styles.protected}>
            أموالك محمية
            <Icon name="shield" size={14} style={{ color: "var(--lime)" }} />
          </span>
        </div>
        <Stat label="الرصيد المعلّق" value={formatUSD(summary.pendingUSD)} />
        <Stat label="الرصيد المتاح" value={formatUSD(summary.availableUSD)} />
        <Stat label="القابل للسحب" value={formatUSD(summary.withdrawableUSD)} />
      </div>

      <div className={styles.layout}>
        <aside className={d.side}>
          <section className={d.panel} style={{ gap: 8 }} aria-label="الفترة">
            <span className={d.label}>الفترة</span>
            <div className={styles.dates}>
              <label className="sr-only" htmlFor="from">من</label>
              <input id="from" type="date" className={d.input} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="من تاريخ" />
              <label className="sr-only" htmlFor="to">إلى</label>
              <input id="to" type="date" className={d.input} value={to} onChange={(e) => setTo(e.target.value)} aria-label="إلى تاريخ" />
            </div>
          </section>

          <fieldset className={d.panel} style={{ gap: 14 }}>
            <legend className={d.label}>نوع المعاملة</legend>
            {(Object.keys(TYPE_LABELS) as TransactionType[]).map((t) => (
              <label key={t} className={d.checkItem} style={{ fontSize: 14.5 }}>
                <input type="checkbox" checked={types.has(t)} onChange={() => toggleType(t)} />
                {TYPE_LABELS[t]}
              </label>
            ))}
          </fieldset>
        </aside>

        <section className={styles.main}>
          <div className={styles.tabs} role="tablist">
            <button type="button" role="tab" aria-selected={tab === "transactions"} className={tab === "transactions" ? styles.tabOn : styles.tab} onClick={() => setTab("transactions")}>
              المعاملات المالية
            </button>
            <button type="button" role="tab" aria-selected={tab === "invoices"} className={tab === "invoices" ? styles.tabOn : styles.tab} onClick={() => setTab("invoices")}>
              الفواتير
            </button>
          </div>

          {tab === "transactions" && visible.length > 0 ? (
            <ul className={styles.list}>
              {visible.map((t) => (
                <li key={t.id} className={styles.row}>
                  <span>{TYPE_LABELS[t.type]}</span>
                  <span className={styles.muted}>{new Date(t.createdAt).toLocaleDateString("ar-EG")}</span>
                  <b>{formatUSD(t.amountUSD)}</b>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <div className={styles.emptyIco}>
                <Icon name="wallet" size={28} style={{ color: "var(--ink)" }} />
              </div>
              <b>{tab === "transactions" ? "لا توجد معاملات بعد" : "لا توجد فواتير بعد"}</b>
              <p>{tab === "transactions" ? "ستظهر هنا إيداعاتك وأرباحك فور بدء أول مشروع." : "ستظهر فواتيرك هنا عند إصدارها."}</p>
              <button type="button" className={`${d.btn} ${d.btnPri}`} style={{ marginTop: 8 }} onClick={() => setTopUpOpen(true)}>
                شحن الرصيد
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.lb}>{label}</span>
      <b className={styles.val}>{value}</b>
    </div>
  );
}
