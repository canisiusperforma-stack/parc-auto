import { parseBody, str, datetime } from '../utils/validate.js';
import { buildInsights, recommendVehicles, assistantReply, fleetHealth, demandForecast } from '../services/ai.js';

export async function insights(req, res) {
  res.json(await buildInsights(req.user));
}

export async function recommend(req, res) {
  const { start_at, end_at, passengers, purpose, destination } = req.query;
  if (!start_at || !end_at) return res.json({ recommendations: [], total_available: 0 });
  const parsed = parseBody({ start_at, end_at }, { start_at: datetime({ required: true }), end_at: datetime({ required: true }) });
  res.json(await recommendVehicles({
    start_at: parsed.start_at,
    end_at: parsed.end_at,
    passengers: passengers ? Number(passengers) : 1,
    purpose: purpose ? String(purpose) : '',
    destination: destination ? String(destination) : '',
  }));
}

export async function assistant(req, res) {
  const { message } = parseBody(req.body, { message: str({ required: true, max: 1000 }) });
  res.json(await assistantReply(req.user, message));
}

export async function fleet(req, res) {
  res.json(await fleetHealth(req.user));
}

export async function forecast(req, res) {
  res.json(await demandForecast(req.user));
}