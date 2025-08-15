import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Copy, Share2, Clock, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';

const SendScreen = () => {
  const [amount, setAmount] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatedCode, setGeneratedCode] = useState(null);
  const [fees, setFees] = useState(null);
  const [error, setError] = useState('');
  const [timeLeft, setTimeLeft] = useState(null);

  const calculateFees = (amountInDollars) => {
    const amountInCents = Math.round(amountInDollars * 100);
    const stripeFee = Math.round(amountInCents * 0.029 + 30);
    const platformFee = Math.round(amountInCents * 0.01);
    const totalFees = stripeFee + platformFee;
    
    return {
      amount: amountInCents,
      stripeFee,
      platformFee,
      totalFees,
      totalCharge: amountInCents + totalFees
    };
  };

  const handleAmountChange = (e) => {
    const value = e.target.value;
    setAmount(value);
    
    if (value && !isNaN(value) && parseFloat(value) > 0) {
      setFees(calculateFees(parseFloat(value)));
    } else {
      setFees(null);
    }
  };

  const handleGenerateCode = async () => {
    if (!amount || !senderName || !senderEmail) {
      setError('Please fill in all fields');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum < 1 || amountNum > 200) {
      setError('Amount must be between $1.00 and $200.00');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3000/api/codes/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(amountNum * 100), // Convert to cents
          senderName,
          senderEmail
        }),
      });

      const data = await response.json();

      if (data.success) {
        setGeneratedCode(data);
        startCountdown(data.expiresAt);
      } else {
        setError(data.error || 'Failed to generate code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startCountdown = (expiresAt) => {
    const updateTimer = () => {
      const now = new Date().getTime();
      const expiry = new Date(expiresAt).getTime();
      const difference = expiry - now;

      if (difference > 0) {
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);
        setTimeLeft(`${minutes}:${seconds.toString().padStart(2, '0')}`);
      } else {
        setTimeLeft('EXPIRED');
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    
    // Clean up interval after 1 hour
    setTimeout(() => clearInterval(interval), 60 * 60 * 1000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const shareCode = () => {
    if (navigator.share) {
      navigator.share({
        title: '3GoodWords Payment Code',
        text: `Your payment code: ${generatedCode.code}`,
      });
    } else {
      copyToClipboard(generatedCode.code);
    }
  };

  if (generatedCode) {
    return (
      <div className="max-w-md mx-auto p-6 space-y-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="text-center">
            <CardHeader>
              <CardTitle className="text-2xl text-green-600">Code Generated!</CardTitle>
              <CardDescription>Share this code to send ${(generatedCode.fees.amount / 100).toFixed(2)}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-gray-50 p-6 rounded-lg">
                <div className="text-3xl font-bold text-gray-800 mb-2">
                  {generatedCode.code}
                </div>
                <div className="flex items-center justify-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-1" />
                  Expires in: {timeLeft}
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button 
                  onClick={() => copyToClipboard(generatedCode.code)}
                  variant="outline"
                  className="flex-1"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy
                </Button>
                <Button 
                  onClick={shareCode}
                  className="flex-1"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>

              <div className="text-xs text-gray-500 space-y-1">
                <div>Amount: ${(generatedCode.fees.amount / 100).toFixed(2)}</div>
                <div>Stripe fee: ${(generatedCode.fees.stripeFee / 100).toFixed(2)}</div>
                <div>Platform fee: ${(generatedCode.fees.platformFee / 100).toFixed(2)}</div>
                <div className="font-semibold">Total charged: ${(generatedCode.fees.totalCharge / 100).toFixed(2)}</div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <Button 
          onClick={() => {
            setGeneratedCode(null);
            setAmount('');
            setSenderName('');
            setSenderEmail('');
            setFees(null);
            setTimeLeft(null);
          }}
          variant="outline"
          className="w-full"
        >
          Send Another
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-center">Send Money</CardTitle>
          <CardDescription className="text-center">
            Generate a 3-word code to send cash
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">Amount ($1 - $200)</Label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                id="amount"
                type="number"
                placeholder="50.00"
                value={amount}
                onChange={handleAmountChange}
                className="pl-10"
                min="1"
                max="200"
                step="0.01"
              />
            </div>
          </div>

          {fees && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="bg-gray-50 p-3 rounded-lg text-sm space-y-1"
            >
              <div className="flex justify-between">
                <span>Amount:</span>
                <span>${(fees.amount / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Stripe fee:</span>
                <span>${(fees.stripeFee / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform fee:</span>
                <span>${(fees.platformFee / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold border-t pt-1">
                <span>Total:</span>
                <span>${(fees.totalCharge / 100).toFixed(2)}</span>
              </div>
            </motion.div>
          )}

          <div className="space-y-2">
            <Label htmlFor="senderName">Your Name</Label>
            <Input
              id="senderName"
              placeholder="John Doe"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="senderEmail">Your Email</Label>
            <Input
              id="senderEmail"
              type="email"
              placeholder="john@example.com"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleGenerateCode}
            disabled={loading || !amount || !senderName || !senderEmail}
            className="w-full"
          >
            {loading ? 'Generating...' : 'Generate Code'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SendScreen;

