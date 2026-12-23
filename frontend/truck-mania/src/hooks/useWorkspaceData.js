import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { tabsFor } from '../config/roleAccess.js';

export function useWorkspaceData(user) {
  const [data, setData] = useState({
    shipments: [],
    notifications: [],
    fleet: null,
    drivers: [],
    trucks: [],
    maintenance: [],
  });
  const [busy, setBusy] = useState(true);

  const refresh = useCallback(async () => {
    setBusy(true);
    try {
      const requests = [api('/shipments'), api('/notifications')];
      if (tabsFor(user).includes('fleet')) {
        requests.push(api('/fleet/summary'));
      }
      // Keep successful sections and previous data if another endpoint fails.
      const results = await Promise.allSettled(requests);
      const updates = {};
      for (const result of results) {
        if (result.status === 'fulfilled') Object.assign(updates, result.value);
        else console.error(result.reason);
      }
      setData((previous) => ({ ...previous, ...updates }));
    } catch (error) {
      console.error(error);
    } finally {
      setBusy(false);
    }
  }, [user]);

  useEffect(() => {
    let current = true;
    queueMicrotask(() => { if (current) refresh(); });
    return () => { current = false; };
  }, [refresh]);

  return { ...data, busy, refresh };
}
