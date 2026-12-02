"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import styles from "./auth.module.css";

type Props = {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  minLength?: number;
};

/** حقل كلمة المرور مع أيقونة القفل وزر العين لإظهار/إخفاء الباسورد */
export function PasswordInput({ id, name, placeholder, autoComplete, minLength }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className={styles.input}>
      <Icon name="lock" size={18} />
      <input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        placeholder={placeholder}
        autoComplete={autoComplete}
        minLength={minLength}
        required
      />
      <button
        type="button"
        className={styles.eye}
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
        aria-pressed={visible}
      >
        <Icon name={visible ? "eyeOff" : "eye"} size={18} />
      </button>
    </div>
  );
}