import { type Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Watu — AI CV Screening',
  description: 'Score candidate-job fit with AI-powered analysis',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
