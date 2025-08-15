import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ExternalLink, DollarSign, Shield, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

const OnboardingModal = ({ isOpen, onClose, onComplete, recipientId, amount }) => {
  const [loading, setLoading] = useState(false);
  const [onboardingUrl, setOnboardingUrl] = useState('');
  const [error, setError] = useState('');
  const [accountId, setAccountId] = useState('');

  useEffect(() => {
    if (isOpen && recipientId) {
      createStripeAccount();
    }
  }, [isOpen, recipientId]);

  const createStripeAccount = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://localhost:3000/api/stripe/create-connect-account', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          recipientId
        }),
      });

      const data = await response.json();

      if (data.success) {
        setOnboardingUrl(data.onboardingUrl);
        setAccountId(data.accountId);
      } else {
        setError(data.error || 'Failed to create account');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOnboardingComplete = () => {
    // In a real app, you'd verify the onboarding status
    // For demo purposes, we'll assume it's complete
    onComplete(accountId);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="max-w-md w-full"
      >
        <Card>
          <CardHeader>
            <CardTitle className="text-xl text-center">Account Setup Required</CardTitle>
            <CardDescription className="text-center">
              Complete your Stripe account setup to receive ${(amount / 100).toFixed(2)}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg space-y-3">
              <div className="flex items-center space-x-2">
                <DollarSign className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Secure Payment Processing</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Bank-Level Security</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-blue-600" />
                <span className="font-medium">Takes 2-3 minutes</span>
              </div>
            </div>

            <div className="text-sm text-gray-600 space-y-2">
              <p>To receive payments, you need to:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Verify your identity</li>
                <li>Add your bank account details</li>
                <li>Accept Stripe's terms of service</li>
              </ul>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              {onboardingUrl ? (
                <Button 
                  onClick={() => window.open(onboardingUrl, '_blank')}
                  className="w-full"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Complete Setup with Stripe
                </Button>
              ) : (
                <Button disabled className="w-full">
                  {loading ? 'Creating account...' : 'Loading...'}
                </Button>
              )}

              <Button 
                variant="outline" 
                onClick={handleOnboardingComplete}
                className="w-full"
                disabled={!onboardingUrl}
              >
                I've Completed Setup
              </Button>

              <Button 
                variant="ghost" 
                onClick={onClose}
                className="w-full"
              >
                Cancel
              </Button>
            </div>

            <div className="text-xs text-gray-500 text-center">
              Your information is processed securely by Stripe and never stored on our servers.
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default OnboardingModal;

