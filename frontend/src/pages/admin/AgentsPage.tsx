import { useEffect, useState } from 'react';
import api from '../../services/api';
import { TableRowSkeleton } from '../../components/common/Skeletons';

const AgentsPage = () => {
  const [agents, setAgents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/agents')
      .then((res) => setAgents(res.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Delivery Agents</h2>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-500 border-b border-gray-100 dark:border-gray-800">
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Phone</th>
              <th className="px-4 py-2">Vehicle</th>
              <th className="px-4 py-2">Deliveries</th>
              <th className="px-4 py-2">Earnings</th>
              <th className="px-4 py-2">Rating</th>
              <th className="px-4 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => <TableRowSkeleton key={i} columns={7} />)
            ) : agents.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-6 text-center text-gray-500">
                  No agents registered yet
                </td>
              </tr>
            ) : (
              agents.map((agent) => (
                <tr key={agent._id} className="border-b border-gray-50 dark:border-gray-800/50">
                  <td className="px-4 py-3">{agent.user?.name}</td>
                  <td className="px-4 py-3">{agent.phone || agent.user?.phone || '—'}</td>
                  <td className="px-4 py-3 capitalize">{agent.vehicle?.type}</td>
                  <td className="px-4 py-3">{agent.totalDeliveries}</td>
                  <td className="px-4 py-3">₹{Math.round(agent.totalEarnings)}</td>
                  <td className="px-4 py-3">⭐ {agent.rating.toFixed(1)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        agent.availability
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {agent.availability ? 'Available' : 'Offline'}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AgentsPage;
