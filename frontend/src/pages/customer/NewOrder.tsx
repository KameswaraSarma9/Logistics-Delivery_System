import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { createOrder } from '../../features/orderSlice';
import toast from 'react-hot-toast';

const packageTypes = ['document', 'small', 'medium', 'large', 'fragile'];

const NewOrder = () => {
  const [form, setForm] = useState({
    pickupAddress: '',
    dropAddress: '',
    packageType: 'small',
    weightKg: 1,
    notes: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading } = useAppSelector((state) => state.orders);

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!form.pickupAddress.trim()) errs.pickupAddress = 'Pickup address is required';
    if (!form.dropAddress.trim()) errs.dropAddress = 'Drop address is required';
    if (form.weightKg <= 0) errs.weightKg = 'Weight must be greater than 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const result = await dispatch(
      createOrder({
        pickup: { address: form.pickupAddress },
        drop: { address: form.dropAddress },
        packageType: form.packageType,
        weightKg: Number(form.weightKg),
        notes: form.notes,
      })
    );

    if (createOrder.fulfilled.match(result)) {
      toast.success('Delivery order created!');
      navigate('/customer/orders');
    } else {
      toast.error((result.payload as string) || 'Failed to create order');
    }
  };

  return (
    <div className="max-w-lg">
      <h2 className="text-xl font-bold mb-6">Create New Delivery</h2>
      <form onSubmit={handleSubmit} className="card space-y-4">
        <div>
          <label className="text-sm font-medium">Pickup Address</label>
          <input
            className="input-field mt-1"
            value={form.pickupAddress}
            onChange={(e) => setForm({ ...form, pickupAddress: e.target.value })}
            placeholder="e.g. 12 MG Road, Bengaluru"
          />
          {errors.pickupAddress && <p className="text-red-500 text-xs mt-1">{errors.pickupAddress}</p>}
        </div>

        <div>
          <label className="text-sm font-medium">Drop Address</label>
          <input
            className="input-field mt-1"
            value={form.dropAddress}
            onChange={(e) => setForm({ ...form, dropAddress: e.target.value })}
            placeholder="e.g. 45 Brigade Road, Bengaluru"
          />
          {errors.dropAddress && <p className="text-red-500 text-xs mt-1">{errors.dropAddress}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium">Package Type</label>
            <select
              className="input-field mt-1"
              value={form.packageType}
              onChange={(e) => setForm({ ...form, packageType: e.target.value })}
            >
              {packageTypes.map((type) => (
                <option key={type} value={type} className="capitalize">
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium">Weight (kg)</label>
            <input
              type="number"
              min={0.1}
              step={0.1}
              className="input-field mt-1"
              value={form.weightKg}
              onChange={(e) => setForm({ ...form, weightKg: Number(e.target.value) })}
            />
            {errors.weightKg && <p className="text-red-500 text-xs mt-1">{errors.weightKg}</p>}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium">Notes (optional)</label>
          <textarea
            className="input-field mt-1"
            rows={2}
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="e.g. Handle with care, ring the bell twice"
          />
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating...' : 'Create Delivery Order'}
        </button>
      </form>
    </div>
  );
};

export default NewOrder;
