import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle, XCircle, Clock, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import OnboardingModal from './OnboardingModal';

const RedeemScreen = () => {
  const [code, setCode] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardingData, setOnboardingData] = useState(null);

  const handleRedeem = async () => {
    if (!code || !recipientName || !recipientEmail) {
      setError('Please fill in all fields');
      return;
    }

    // Validate code format (should be three words separated by hyphens)
    const codePattern = /^[a-z]+-[a-z]+-[a-z]+$/;
    if (!codePattern.test(code.toLowerCase())) {
      setError('Invalid code format. Code should be three words separated by hyphens.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3000/api/codes/redeem', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          code: code.toLowerCase(),
          recipientName,
          recipientEmail
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult({
          type: 'success',
          message: 'Code redeemed successfully!',
          amount: data.amount,
          currency: data.currency
        });
      } else if (data.needsOnboarding) {
        setOnboardingData(data);
        setShowOnboarding(true);
      } else {
        setError(data.error || 'Failed to redeem code');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = async (accountId) => {
    setShowOnboarding(false);
    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/codes/complete-onboarding', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId: onboardingData.recipientId,
          codeId: onboardingData.codeId
        }),
      });

      const data = await response.json();

      if (data.success) {
        setResult({
          type: 'success',
          message: 'Code redeemed successfully!',
          amount: data.amount,
          currency: data.currency
        });
      } else {
        setError(data.error || 'Failed to complete redemption');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatCode = (value) => {
    // Remove any non-alphabetic characters and convert to lowercase
    const cleaned = value.replace(/[^a-zA-Z]/g, '').toLowerCase();
    
    // Add hyphens after every word (assuming max 3 words)
    let formatted = '';
    for (let i = 0; i < cleaned.length; i++) {
      if (i > 0 && i % 4 === 0 && formatted.split('-').length < 3) {
        formatted += '-';
      }
      formatted += cleaned[i];
    }
    
    return formatted;
  };

  const handleCodeChange = (e) => {
    const formatted = formatCode(e.target.value);
    setCode(formatted);
  };

  if (result) {
    return (
      <div className="max-w-md mx-auto p-6">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto mb-4">
                {result.type === 'success' ? (
                  <CheckCircle className="w-16 h-16 text-green-500" />
                ) : (
                  <XCircle className="w-16 h-16 text-red-500" />
                )}
              </div>
              <CardTitle className={`text-2xl ${result.type === 'success' ? 'text-green-600' : 'text-red-600'}`}>
                {result.type === 'success' ? 'Success!' : 'Failed'}
              </CardTitle>
              <CardDescription>{result.message}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {result.type === 'success' && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-2xl font-bold text-green-800">
                    ${(result.amount / 100).toFixed(2)}
                  </div>
                  <div className="text-sm text-green-600">
                    has been transferred to your account
                  </div>
                </div>
              )}
              
              <Button 
                onClick={() => {
                  setResult(null);
                  setCode('');
                  setRecipientName('');
                  setRecipientEmail('');
                }}
                className="w-full"
              >
                Redeem Another Code
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto p-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-center">Redeem Code</CardTitle>
          <CardDescription className="text-center">
            Enter your 3-word code to receive money
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">3-Word Code</Label>
            <Input
              id="code"
              placeholder="happy-beach-dance"
              value={code}
              onChange={handleCodeChange}
              className="text-center text-lg font-mono"
              maxLength={20}
            />
            <div className="text-xs text-gray-500 text-center">
              Format: word-word-word
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipientName">Your Name</Label>
            <Input
              id="recipientName"
              placeholder="Jane Doe"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="recipientEmail">Your Email</Label>
            <Input
              id="recipientEmail"
              type="email"
              placeholder="jane@example.com"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button 
            onClick={handleRedeem}
            disabled={loading || !code || !recipientName || !recipientEmail}
            className="w-full"
          >
            {loading ? 'Redeeming...' : 'Redeem Code'}
          </Button>

          <div className="text-xs text-gray-500 text-center space-y-1">
            <div>• Codes expire in 1 hour</div>
            <div>• First-time recipients need to complete onboarding</div>
            <div>• Funds are transferred directly to your account</div>
          </div>
        </CardContent>
      </Card>

      {showOnboarding && (
        <OnboardingModal
          isOpen={showOnboarding}
          onClose={() => setShowOnboarding(false)}
          onComplete={handleOnboardingComplete}
          recipientId={onboardingData?.recipientId}
          amount={onboardingData?.amount}
        />
      )}
    </div>
  );
};

export default RedeemScreen;

