
import { ShieldCheckIcon, LockIcon, ListIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';

const FeaturesSection = () => {
  const features = [
    {
      icon: <ShieldCheckIcon className="h-6 w-6" />,
      title: "Secure Voting",
      description: "Every vote is encrypted and stored securely on the blockchain."
    },
    {
      icon: <LockIcon className="h-6 w-6" />,
      title: "Immutable Records",
      description: "Once cast, votes cannot be altered or tampered with."
    },
    {
      icon: <ListIcon className="h-6 w-6" />,
      title: "Real-time Results",
      description: "View election results as they happen with full transparency."
    }
  ];

  return (
    <section className="py-12 px-6 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="border p-6">
              <CardContent className="p-0 space-y-4">
                <div className="text-blue-500 p-3 rounded-full bg-blue-100 inline-block">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
