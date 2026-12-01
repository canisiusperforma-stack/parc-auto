import mongoose from 'mongoose';
import { nextId } from './counter.js';

const { Schema } = mongoose;

const toId = (v) => (v == null || v === '' ? null : Number(v));

const baseOptions = {
  versionKey: false,
  toJSON: {
    virtuals: false,
    transform(_doc, ret) {
      delete ret._id;
      return ret;
    },
  },
};

const roleSchema = new Schema({ id: { type: Number, unique: true }, name: { type: String, unique: true } }, baseOptions);

const userSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  role_id: Number,
  first_name: String,
  last_name: String,
  email: { type: String, unique: true, index: true },
  password_hash: String,
  phone: { type: String, default: null },
  active: { type: Number, default: 1 },
  email_verified: { type: Number, default: 1 },
  verification_code: { type: String, default: null },
  verification_expires_at: { type: String, default: null },
  created_at: String,
  updated_at: String,
}, baseOptions);

const vehicleCategorySchema = new Schema({
  id: { type: Number, unique: true, index: true },
  name: { type: String, unique: true },
  description: { type: String, default: null },
}, baseOptions);

const vehicleSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  category_id: { type: Number, default: null, index: true },
  registration: { type: String, unique: true, index: true },
  brand: String,
  model: String,
  year: { type: Number, default: null },
  color: { type: String, default: null },
  fuel_type: { type: String, default: 'diesel' },
  transmission: { type: String, default: 'manuelle' },
  seats: { type: Number, default: 5 },
  mileage: { type: Number, default: 0 },
  daily_rate: { type: Number, default: 0 },
  first_registration_date: { type: String, default: null },
  insurance_company: { type: String, default: null },
  insurance_expiry: { type: String, default: null },
  technical_inspection_expiry: { type: String, default: null },
  status: { type: String, default: 'available', index: true },
  photo: { type: String, default: null },
  description: { type: String, default: null },
  created_at: String,
  updated_at: String,
}, baseOptions);

const driverSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  user_id: { type: Number, default: null, index: true },
  first_name: String,
  last_name: String,
  phone: { type: String, default: null },
  email: { type: String, default: null },
  address: { type: String, default: null },
  license_number: { type: String, unique: true, index: true },
  license_category: { type: String, default: null },
  license_expiry: String,
  status: { type: String, default: 'available' },
  hire_date: { type: String, default: null },
  created_at: String,
  updated_at: String,
}, baseOptions);

const reservationSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  user_id: { type: Number, index: true },
  vehicle_id: { type: Number, default: null, index: true },
  driver_id: { type: Number, default: null, index: true },
  driver_requested: { type: Number, default: 0 },
  start_at: String,
  end_at: String,
  destination: String,
  purpose: String,
  passengers: { type: Number, default: 1 },
  status: { type: String, default: 'pending', index: true },
  rejection_reason: { type: String, default: null },
  mileage_start: { type: Number, default: null },
  mileage_end: { type: Number, default: null },
  decided_by: { type: Number, default: null },
  created_at: String,
  updated_at: String,
}, baseOptions);
reservationSchema.index({ vehicle_id: 1, status: 1, start_at: 1, end_at: 1 });
reservationSchema.index({ driver_id: 1, status: 1, start_at: 1, end_at: 1 });

const vehicleMaintenanceSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  vehicle_id: { type: Number, index: true },
  type: String,
  maintenance_date: String,
  mileage: { type: Number, default: null },
  description: { type: String, default: null },
  cost: { type: Number, default: 0 },
  garage: { type: String, default: null },
  next_date: { type: String, default: null },
  next_mileage: { type: Number, default: null },
  created_by: { type: Number, default: null },
  created_at: String,
}, baseOptions);

const vehicleMileageSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  vehicle_id: { type: Number, index: true },
  reservation_id: { type: Number, default: null },
  mileage: Number,
  context: String,
  recorded_at: String,
}, baseOptions);

const vehicleRepairSchema = new Schema({
  id: { type: Number, unique: true },
  vehicle_id: Number,
  problem: String,
  reported_date: String,
  status: { type: String, default: 'reported' },
  estimated_cost: { type: Number, default: null },
  final_cost: { type: Number, default: null },
  resolved_date: { type: String, default: null },
  reported_by: { type: Number, default: null },
}, baseOptions);

const vehicleDocumentSchema = new Schema({
  id: { type: Number, unique: true },
  vehicle_id: Number,
  type: String,
  file_path: { type: String, default: null },
  expiry_date: { type: String, default: null },
}, baseOptions);

const notificationSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  user_id: { type: Number, index: true },
  type: { type: String, default: 'info' },
  title: { type: String, default: '' },
  message: String,
  link: { type: String, default: null },
  meta: { type: Schema.Types.Mixed, default: null },
  is_read: { type: Number, default: 0 },
  read_at: { type: String, default: null },
  created_at: String,
}, baseOptions);

const settingSchema = new Schema({
  setting_key: { type: String, unique: true },
  setting_value: { type: String, default: '' },
}, baseOptions);

const documentSequenceSchema = new Schema({
  kind: String,
  year: Number,
  last_number: { type: Number, default: 0 },
}, baseOptions);
documentSequenceSchema.index({ kind: 1, year: 1 }, { unique: true });

const invoiceSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  number: { type: String, unique: true },
  reservation_id: { type: Number, unique: true, index: true },
  issue_date: String,
  // Échéance de paiement = date de départ de la réservation − 7 jours.
  payment_deadline: String,
  days: Number,
  unit_price: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  paid_amount: { type: Number, default: 0 },
  status: { type: String, default: 'unpaid', index: true },
  notes: { type: String, default: null },
  created_by: { type: Number, default: null },
  created_at: String,
}, baseOptions);

const paymentSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  receipt_number: { type: String, default: undefined },
  invoice_id: { type: Number, index: true },
  amount: Number,
  method: String,
  reference: { type: String, default: null },
  status: { type: String, default: 'validated', index: true }, // pending | validated | rejected
  paid_at: String,
  recorded_by: { type: Number, default: null },
  validated_by: { type: Number, default: null },
  validated_at: { type: String, default: null },
  rejection_reason: { type: String, default: null },
  created_at: String,
}, baseOptions);
// Les paiements en attente n'ont pas de reçu : ils ne doivent pas entrer en
// collision dans l'index (plusieurs valeurs `null` seraient considérées comme un doublon).
paymentSchema.index({ receipt_number: 1 }, { unique: true, partialFilterExpression: { receipt_number: { $type: 'string' } } });

const contractSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  number: { type: String, unique: true },
  reservation_id: { type: Number, unique: true, index: true },
  issued_at: String,
  signed_at: { type: String, default: null },
  created_by: { type: Number, default: null },
}, baseOptions);

const knowledgeChunkSchema = new Schema({
  index: Number,
  text: String,
}, { _id: false });

const knowledgeDocumentSchema = new Schema({
  id: { type: Number, unique: true, index: true },
  title: String,
  filename: String,
  mime: { type: String, default: '' },
  size: { type: Number, default: 0 },
  text: String,
  chunks: { type: [knowledgeChunkSchema], default: [] },
  uploaded_by: { type: Number, default: null },
  created_at: String,
}, baseOptions);

export const Role = mongoose.models.Role || mongoose.model('Role', roleSchema);
export const User = mongoose.models.User || mongoose.model('User', userSchema);
export const VehicleCategory = mongoose.models.VehicleCategory || mongoose.model('VehicleCategory', vehicleCategorySchema);
export const Vehicle = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);
export const Driver = mongoose.models.Driver || mongoose.model('Driver', driverSchema);
export const Reservation = mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema);
export const VehicleMaintenance = mongoose.models.VehicleMaintenance || mongoose.model('VehicleMaintenance', vehicleMaintenanceSchema);
export const VehicleMileage = mongoose.models.VehicleMileage || mongoose.model('VehicleMileage', vehicleMileageSchema);
export const VehicleRepair = mongoose.models.VehicleRepair || mongoose.model('VehicleRepair', vehicleRepairSchema);
export const VehicleDocument = mongoose.models.VehicleDocument || mongoose.model('VehicleDocument', vehicleDocumentSchema);
export const Notification = mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
export const Setting = mongoose.models.Setting || mongoose.model('Setting', settingSchema);
export const DocumentSequence = mongoose.models.DocumentSequence || mongoose.model('DocumentSequence', documentSequenceSchema);
export const Invoice = mongoose.models.Invoice || mongoose.model('Invoice', invoiceSchema);
export const Payment = mongoose.models.Payment || mongoose.model('Payment', paymentSchema);
export const Contract = mongoose.models.Contract || mongoose.model('Contract', contractSchema);
export const KnowledgeDocument = mongoose.models.KnowledgeDocument || mongoose.model('KnowledgeDocument', knowledgeDocumentSchema);

export { nextId, toId };