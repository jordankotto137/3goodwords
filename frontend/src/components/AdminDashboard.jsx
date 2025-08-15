import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  DollarSign, 
  Users, 
  CreditCard, 
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  RefreshCw
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [codes, setCodes] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, codesRes, transactionsRes] = await Promise.all([
        fetch('http://localhost:3000/api/admin/stats'),
        fetch('http://localhost:3000/api/admin/codes?limit=10'),
        fetch('http://localhost:3000/api/admin/transactions?limit=10')
      ]);

      const [statsData, codesData, transactionsData] = await Promise.all([
        statsRes.json(),
        codesRes.json(),
        transactionsRes.json()
      ]);

      setStats(statsData);
      setCodes(codesData.codes || []);
      setTransactions(transactionsData.transactions || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: 'secondary',
      redeemed: 'default',
      expired: 'destructive',
      succeeded: 'default',
      failed: 'destructive'
    };

    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      redeemed: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      succeeded: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800'
    };

    return (
      <Badge variant={variants[status]} className={colors[status]}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const formatCurrency = (cents) => {
    return `$${(cents / 100).toFixed(2)}`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <RefreshCw className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Button onClick={fetchData} variant="outline">
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(stats?.codes?.totalRedeemedAmount || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Platform fees: {formatCurrency(stats?.transactions?.totalPlatformFees || 0)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.users?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              Registered users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Codes</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.codes?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.codes?.redeemed || 0} redeemed, {stats?.codes?.pending || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.codes?.total > 0 
                ? Math.round((stats.codes.redeemed / stats.codes.total) * 100)
                : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Redemption rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="codes">Recent Codes</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Code Status Distribution</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="flex items-center">
                    <Clock className="w-4 h-4 mr-2 text-yellow-500" />
                    Pending
                  </span>
                  <span>{stats?.codes?.pending || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center">
                    <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                    Redeemed
                  </span>
                  <span>{stats?.codes?.redeemed || 0}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="flex items-center">
                    <XCircle className="w-4 h-4 mr-2 text-red-500" />
                    Expired
                  </span>
                  <span>{stats?.codes?.expired || 0}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Transaction Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Transactions:</span>
                  <span>{stats?.transactions?.total || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Successful:</span>
                  <span>{stats?.transactions?.successful || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span>Platform Revenue:</span>
                  <span>{formatCurrency(stats?.transactions?.totalPlatformFees || 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Stripe Fees:</span>
                  <span>{formatCurrency(stats?.transactions?.totalStripeFees || 0)}</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="codes">
          <Card>
            <CardHeader>
              <CardTitle>Recent Codes</CardTitle>
              <CardDescription>Latest 10 generated codes</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {codes.map((code) => (
                  <div key={code.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">{formatCurrency(code.amount)}</div>
                      <div className="text-sm text-gray-500">
                        From: {code.sender_name || 'Unknown'} • {formatDate(code.created_at)}
                      </div>
                      {code.recipient_name && (
                        <div className="text-sm text-gray-500">
                          To: {code.recipient_name}
                        </div>
                      )}
                    </div>
                    <div className="text-right space-y-1">
                      {getStatusBadge(code.status)}
                      {code.redeemed_at && (
                        <div className="text-xs text-gray-500">
                          Redeemed: {formatDate(code.redeemed_at)}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
              <CardDescription>Latest 10 payment transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="space-y-1">
                      <div className="font-medium">{formatCurrency(transaction.amount)}</div>
                      <div className="text-sm text-gray-500">
                        {transaction.sender_name} → {transaction.recipient_name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDate(transaction.created_at)}
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      {getStatusBadge(transaction.status)}
                      <div className="text-xs text-gray-500">
                        Fee: {formatCurrency(transaction.fee_amount || 0)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;

