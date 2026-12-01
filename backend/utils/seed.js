import bcrypt from 'bcryptjs';
import { connectDB, disconnectDB } from '../config/db.js';
import {
  Role, User, VehicleCategory, Vehicle, Driver, Reservation, VehicleMaintenance, VehicleMileage,
  Setting, Invoice, Payment, Contract, DocumentSequence,
} from '../models/index.js';
import { nextId } from '../models/counter.js';
import { insertRow, withTransaction } from './sql.js';
import { createContractIfMissing, createInvoice, recalcInvoice } from '../services/billing.js';
import { nextNumber } from '../services/documentNumbers.js';

const day = (offset) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};
const at = (offset, time) => `${day(offset)} ${time}`;
const PASSWORD = 'Parc2026!';

const baseUsers = [
  ['admin', 'Admin', 'Système', 'admin@parc.mg'],
  ['manager', 'Hery', 'Randria', 'gestionnaire@parc.mg'],
  ['user', 'Jean', 'Rakoto', 'jean.rakoto@parc.mg'],
  ['user', 'Lala', 'Rasoa', 'lala.rasoa@parc.mg'],
  ['driver', 'Faly', 'Andria', 'faly.andria@parc.mg'],
];
const TSOU = { role: 'admin', first: 'Tsou', last: 'Admin', email: 'tsou@parc.mg', password: '1234' };

async function ensureRefs() {
  const roleNames = ['admin', 'manager', 'user', 'driver'];
  for (const name of roleNames) {
    const exists = await Role.findOne({ name });
    if (!exists) await Role.create({ id: await nextId('Role'), name });
  }
  const catNames = ['Berline', 'SUV', '4x4', 'Minibus', 'Camion', 'Utilitaire'];
  for (const name of catNames) {
    const exists = await VehicleCategory.findOne({ name });
    if (!exists) await VehicleCategory.create({ id: await nextId('VehicleCategory'), name, description: null });
  }
  const defaults = [
    ['org_name', 'Mon organisation'], ['org_address', ''], ['org_city', ''],
    ['org_phone', ''], ['org_email', ''], ['org_nif', ''], ['org_stat', ''],
  ];
  for (const [k, v] of defaults) {
    await Setting.updateOne({ setting_key: k }, { $setOnInsert: { setting_key: k, setting_value: v } }, { upsert: true });
  }
}

async function roleId(name) { return (await Role.findOne({ name }).lean()).id; }
async function userExists(email) { return !!(await User.findOne({ email }).lean()); }

async function insertUser(role, first, last, email, password) {
  return insertRow(User, {
    role_id: await roleId(role), first_name: first, last_name: last, email,
    password_hash: await bcrypt.hash(password, 10), phone: null, active: 1,
    email_verified: 1, verification_code: null, verification_expires_at: null,
    created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
  });
}

export async function seed() {
  await connectDB();
  await ensureRefs();

  if (await userExists('admin@parc.mg')) {
    console.log('Données de base déjà présentes.');
  } else {
    const ids = {};
    for (const [role, first, last, mail] of baseUsers) ids[mail] = await insertUser(role, first, last, mail, PASSWORD);

    const cats = await VehicleCategory.find().lean();
    const cat = Object.fromEntries(cats.map((c) => [c.name, c.id]));
    const vehicles = [
      ['4x4', '1234 TBA', 'Toyota', 'Hilux', 2022, 'Blanc', 'diesel', 'manuelle', 5, 48200, day(200), day(150)],
      ['Berline', '5678 TBC', 'Toyota', 'Corolla', 2021, 'Gris', 'essence', 'automatique', 5, 62100, day(12), day(90)],
      ['SUV', '2468 TAB', 'Hyundai', 'Tucson', 2023, 'Noir', 'diesel', 'automatique', 5, 21500, day(300), day(20)],
      ['Minibus', '1357 TAC', 'Toyota', 'Hiace', 2020, 'Blanc', 'diesel', 'manuelle', 14, 97300, day(120), day(60)],
      ['Utilitaire', '9753 TBD', 'Renault', 'Kangoo', 2019, 'Bleu', 'diesel', 'manuelle', 3, 134800, day(45), day(-5)],
      ['Camion', '8642 TAD', 'Isuzu', 'NPR', 2018, 'Blanc', 'diesel', 'manuelle', 3, 210400, day(90), day(75)],
    ];
    for (const [c, reg, brand, model, year, color, fuel, gear, seats, km, ins, ct] of vehicles) {
      await insertRow(Vehicle, {
        category_id: cat[c], registration: reg, brand, model, year, color, fuel_type: fuel, transmission: gear,
        seats, mileage: km, daily_rate: 0, insurance_expiry: ins, technical_inspection_expiry: ct,
        status: 'available', created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });
    }

    await insertRow(Driver, { user_id: ids['faly.andria@parc.mg'], first_name: 'Faly', last_name: 'Andria', phone: '034 00 000 01', license_number: 'MG-001-2019', license_category: 'B', license_expiry: day(400), status: 'available', hire_date: '2019-03-01', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    await insertRow(Driver, { user_id: null, first_name: 'Rija', last_name: 'Rabe', phone: '034 00 000 02', license_number: 'MG-002-2020', license_category: 'C', license_expiry: day(25), status: 'available', hire_date: '2020-06-15', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    await insertRow(Driver, { user_id: null, first_name: 'Toky', last_name: 'Razafy', phone: '034 00 000 03', license_number: 'MG-003-2021', license_category: 'D', license_expiry: day(700), status: 'available', hire_date: '2021-09-10', created_at: new Date().toISOString(), updated_at: new Date().toISOString() });

    const hilux = await Vehicle.findOne({ registration: '1234 TBA' }).lean();
    await insertRow(VehicleMaintenance, {
      vehicle_id: hilux.id, type: 'vidange', maintenance_date: day(-60), mileage: 47000, cost: 180000,
      garage: 'Garage Central', next_date: day(20), next_mileage: 57000, created_by: ids['gestionnaire@parc.mg'],
      created_at: new Date().toISOString(),
    });
    console.log(`Données de base créées (mot de passe des comptes de démonstration : ${PASSWORD}).`);
  }

  if (await userExists(TSOU.email)) {
    console.log(`Compte ${TSOU.email} déjà présent.`);
  } else {
    await insertUser(TSOU.role, TSOU.first, TSOU.last, TSOU.email, TSOU.password);
    console.log(`Administrateur créé : ${TSOU.email} / ${TSOU.password}`);
  }

  const reservationCount = await Reservation.countDocuments();
  if (reservationCount) {
    console.log('Réservations déjà présentes.');
  } else {
    const idOfUser = async (email) => (await User.findOne({ email }).lean())?.id;
    const idOfVeh = async (reg) => (await Vehicle.findOne({ registration: reg }).lean())?.id;
    const idOfDrv = async (lic) => (await Driver.findOne({ license_number: lic }).lean())?.id;
    const jean = await idOfUser('jean.rakoto@parc.mg');
    const lala = await idOfUser('lala.rasoa@parc.mg');
    const hery = await idOfUser('gestionnaire@parc.mg');

    if (jean && lala && hery) {
      const hilux = await idOfVeh('1234 TBA');
      const tucson = await idOfVeh('2468 TAB');
      const hiace = await idOfVeh('1357 TAC');
      const kangoo = await idOfVeh('9753 TBD');
      const rija = await idOfDrv('MG-002-2020');
      const toky = await idOfDrv('MG-003-2021');

      const insertRes = (r) => insertRow(Reservation, {
        user_id: r.user, vehicle_id: r.vehicle ?? null, driver_id: r.driver ?? null, driver_requested: r.driver ? 1 : 0,
        start_at: r.start, end_at: r.end, destination: r.destination, purpose: r.purpose, passengers: r.passengers,
        status: r.status, rejection_reason: r.reason ?? null, mileage_start: r.kmStart ?? null, mileage_end: r.kmEnd ?? null,
        decided_by: r.decidedBy ?? null, created_at: new Date().toISOString(), updated_at: new Date().toISOString(),
      });

      const doneId = await insertRes({ user: jean, vehicle: hilux, driver: rija, start: at(-10, '08:00:00'), end: at(-9, '18:00:00'), destination: 'Antsirabe', purpose: 'Visite de chantier', passengers: 3, status: 'completed', kmStart: 47750, kmEnd: 48200, decidedBy: hery });
      await insertRow(VehicleMileage, { vehicle_id: hilux, reservation_id: doneId, mileage: 47750, context: 'reservation_start', recorded_at: new Date().toISOString() });
      await insertRow(VehicleMileage, { vehicle_id: hilux, reservation_id: doneId, mileage: 48200, context: 'reservation_end', recorded_at: new Date().toISOString() });

      await insertRes({ user: lala, vehicle: tucson, driver: toky, start: at(3, '08:00:00'), end: at(4, '17:00:00'), destination: 'Toamasina', purpose: 'Réunion avec un partenaire', passengers: 2, status: 'validated', decidedBy: hery });
      await insertRes({ user: jean, vehicle: kangoo, start: at(7, '07:30:00'), end: at(7, '17:30:00'), destination: 'Mahajanga', purpose: 'Livraison de matériel', passengers: 1, status: 'pending' });
      await insertRes({ user: lala, vehicle: hiace, start: at(5, '06:00:00'), end: at(6, '20:00:00'), destination: 'Fianarantsoa', purpose: "Sortie d'équipe", passengers: 10, status: 'rejected', reason: 'Véhicule déjà prévu pour une autre mission', decidedBy: hery });
      console.log("Réservations d'exemple créées (terminée, validée, en attente, refusée).");
    }
  }

  const RATES = { '1234 TBA': 250000, '5678 TBC': 150000, '2468 TAB': 200000, '1357 TAC': 300000, '9753 TBD': 120000, '8642 TAD': 350000 };
  for (const [reg, rate] of Object.entries(RATES)) {
    await Vehicle.updateOne({ registration: reg, daily_rate: 0 }, { $set: { daily_rate: rate } });
  }

  const orgDefault = await Setting.findOne({ setting_key: 'org_name', setting_value: 'Mon organisation' }).lean();
  if (orgDefault) {
    const org = {
      org_name: 'Société Malagasy de Transport (démo)', org_address: 'Lot II A 45, Analakely', org_city: 'Antananarivo',
      org_phone: '020 22 000 00', org_email: 'contact@parc.mg', org_nif: '1000000000', org_stat: '49100 11 2020 0 00001',
    };
    for (const [k, v] of Object.entries(org)) await Setting.updateOne({ setting_key: k }, { $set: { setting_value: v } });
    console.log("Coordonnées de l'organisation (démo) renseignées : modifiables dans Paramètres.");
  }

  const invoiceCount = await Invoice.countDocuments();
  if (invoiceCount) {
    console.log('Facturation déjà présente.');
  } else {
    const reservations = await Reservation.find({ status: { $in: ['completed', 'validated'] } }).lean();
    const manager = await User.findOne({ email: 'gestionnaire@parc.mg' }).lean();
    const addPayment = async (invoiceId, amount, method, reference, daysAgo) => {
      await withTransaction(null, async (conn) => {
        const receipt = await nextNumber(conn, 'receipt');
        const paidAt = new Date(Date.now() - daysAgo * 86400000).toISOString().replace('T', ' ').slice(0, 19);
        await insertRow(Payment, { receipt_number: receipt, invoice_id: invoiceId, amount, method, reference, paid_at: paidAt, recorded_by: manager.id, created_at: new Date().toISOString() }, conn.session);
        await recalcInvoice(conn, invoiceId);
      });
    };
    for (const r of reservations) {
      const { id: contractId } = await withTransaction(null, (c) => createContractIfMissing(c, r.id, manager.id));
      const invoiceId = await withTransaction(null, (c) => createInvoice(c, r.id, manager.id, {}));
      if (r.status === 'completed') {
        await Contract.updateOne({ id: contractId }, { $set: { signed_at: new Date(Date.now() - 11 * 86400000).toISOString().replace('T', ' ').slice(0, 19) } });
        await addPayment(invoiceId, 250000, 'mobile_money', 'MVola 034 12 345 67', 10);
        const inv = await Invoice.findOne({ id: invoiceId }).lean();
        await addPayment(invoiceId, inv.total - 250000, 'especes', null, 8);
      } else {
        await addPayment(invoiceId, 100000, 'mobile_money', 'MVola 034 98 765 43', 1);
      }
    }
    console.log('Contrats, factures et reçus de démonstration créés.');
  }
}

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seed.js')) {
  try {
    await seed();
  } finally {
    await disconnectDB();
  }
}