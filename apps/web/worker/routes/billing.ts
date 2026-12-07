import { PLAN_LIMITS } from '@afa/shared';
import { Hono } from 'hono';
import type { Env } from '../types.js';

export const billingRouter = new Hono<{ Bindings: Env }>();

billingRouter.get('/plans', (c) => {
  return c.json({
    plans: Object.values(PLAN_LIMITS),
    polarConfigured: Boolean(
      c.env.POLAR_ACCESS_TOKEN &&
        (c.env.POLAR_MAKER_MONTHLY_PRODUCT_ID ||
          c.env.POLAR_MAKER_YEARLY_PRODUCT_ID ||
          c.env.POLAR_PRO_MONTHLY_PRODUCT_ID ||
          c.env.POLAR_PRO_YEARLY_PRODUCT_ID),
    ),
    checkoutSlugs: {
      maker: {
        month: 'maker-monthly',
        year: 'maker-yearly',
      },
      pro: {
        month: 'pro-monthly',
        year: 'pro-yearly',
      },
    },
  });
});
