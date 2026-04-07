import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, Building2, Users, ShieldAlert, Clock, ChevronRight } from 'lucide-react';
import { getHQDashboard } from '../../services/api';
import { format } from 'date-fns';
import clsx from 'clsx';

function StatCard({ icon: Icon, label, value, color = 'blue' }) {

  const colors = {
    blue: 'text-blue-400 bg-blue-900/20',
    red: 'text-red-400 bg-red-900/20',
    green: 'text-green-400 bg-green-900/20',
    amber: 'text-amber-400 bg-amber-900/20'
  };

  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-2">
        <div className={clsx('w-9 h-9 rounded-lg flex items-center justify-center', colors[color])}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <div className="text-xl font-bold text-white">{value ?? 0}</div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  );
}

export default function HQDashboard() {

  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchDashboard = async () => {

      try {

        const res = await getHQDashboard()

        setData(res.data.data)

      } catch (err) {

        console.error(err)

      } finally {

        setLoading(false)

      }

    }

    fetchDashboard()

  }, [])

  if (loading) return <div>Loading...</div>

  const { overview, pendingStations } = data || {}

  return (

    <div className="space-y-6">

      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">
          HQ Dashboard
        </h1>

        <div className="text-sm text-gray-400">
          <Clock className="inline w-3 h-3 mr-1" />
          {format(new Date(), 'dd MMM yyyy HH:mm')}
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">

        <StatCard
          icon={Building2}
          label="Registered Stations"
          value={overview?.totalStations}
        />

        <StatCard
          icon={Users}
          label="Pending Requests"
          value={overview?.pendingRegistrations}
          color="amber"
        />

      </div>


      {/* Pending Stations */}

      {pendingStations?.length > 0 && (

        <div className="card p-5">

          <h2 className="text-lg font-semibold text-white mb-4">
            Pending Registration Requests
          </h2>

          <div className="space-y-3">

            {pendingStations.map(station => (

              <div
                key={station._id}
                className="flex items-center justify-between p-3 border border-gray-700 rounded-lg"
              >

                <div>

                  <p className="text-white font-medium">
                    {station.name}
                  </p>

                  <p className="text-sm text-gray-400">
                    {station.state} • {station.district}
                  </p>

                </div>

                <button
                  onClick={() => navigate('/dashboard/stations')}
                  className="text-amber-400"
                >
                  Review
                </button>

              </div>

            ))}

          </div>

        </div>

      )}

    </div>

  )

}