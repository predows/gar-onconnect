import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

// Média das avaliações que o usuário logado recebeu.
export const MyRating = () => {
  const { user } = useAuth();
  const [avg, setAvg] = useState(null);
  useEffect(() => {
    if (!user) return;
    supabase.from('ratings').select('score').eq('rated_id', user.id).then(({ data }) => {
      if (data?.length) setAvg((data.reduce((s, r) => s + r.score, 0) / data.length).toFixed(1) + ` (${data.length})`);
    });
  }, [user]);
  return <p className="text-2xl font-bold">{avg ?? '—'}</p>;
};

// Garçom avalia restaurante e vice-versa.
export const RatePanel = ({ target }) => {
  const { toast } = useToast();
  const [accounts, setAccounts] = useState([]);
  const [ratedId, setRatedId] = useState('');
  const [score, setScore] = useState(0);
  const label = target === 'waiter' ? 'garçom' : 'restaurante';

  useEffect(() => {
    supabase.rpc('list_accounts', { kind: target }).then(({ data }) => setAccounts(data || []));
  }, [target]);

  const submit = async () => {
    const { error } = await supabase.from('ratings').upsert({ rated_id: ratedId, score }, { onConflict: 'rater_id,rated_id' });
    toast(error ? { variant: 'destructive', title: 'Erro ao avaliar', description: error.message } : { title: 'Avaliação enviada!' });
    if (!error) { setRatedId(''); setScore(0); }
  };

  return (
    <div className="bg-secondary rounded-2xl p-6 border border-border mb-8">
      <h2 className="text-xl font-bold mb-4">Avaliar um {label}</h2>
      <div className="flex flex-wrap items-center gap-4">
        <select value={ratedId} onChange={(e) => setRatedId(e.target.value)} className="p-2 rounded-md bg-background border border-border">
          <option value="">Escolha o {label}</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star key={n} onClick={() => setScore(n)} className={`w-7 h-7 cursor-pointer ${n <= score ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground'}`} />
          ))}
        </div>
        <Button disabled={!ratedId || !score} onClick={submit}>Enviar</Button>
      </div>
    </div>
  );
};
