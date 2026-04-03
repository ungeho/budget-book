import { useState, useCallback, useEffect, useMemo } from 'react';
import type { Subscription } from '../types';
import { loadSubscriptions, saveSubscriptions } from '../utils/storage';

export interface SubscriptionInput {
  name: string;
  amount: number;
  category: string;
  cycle: 'monthly' | 'yearly';
  nextBillingDate: string;
  memo: string;
}

export function useSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<Subscription[]>(loadSubscriptions);

  useEffect(() => {
    saveSubscriptions(subscriptions);
  }, [subscriptions]);

  const addSubscription = useCallback((input: SubscriptionInput) => {
    const newSub: Subscription = {
      ...input,
      id: crypto.randomUUID(),
    };
    setSubscriptions((prev) => [...prev, newSub]);
  }, []);

  const deleteSubscription = useCallback((id: string) => {
    setSubscriptions((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const monthlyCost = useMemo(() => {
    return subscriptions.reduce((sum, s) => {
      return sum + (s.cycle === 'yearly' ? Math.round(s.amount / 12) : s.amount);
    }, 0);
  }, [subscriptions]);

  return { subscriptions, addSubscription, deleteSubscription, monthlyCost };
}
