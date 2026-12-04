import React, { useState } from 'react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';

// Valor de painel que o próprio usuário define; salvo nos metadados da conta (Supabase).
const EditableStat = ({ field, placeholder = '—' }) => {
  const { user } = useAuth();
  const saved = user?.user_metadata?.stats?.[field] ?? '';
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(saved);

  const save = async () => {
    setEditing(false);
    if (value === saved) return;
    const stats = { ...(user?.user_metadata?.stats || {}), [field]: value };
    await supabase.auth.updateUser({ data: { stats } });
  };

  if (editing) {
    return (
      <input autoFocus value={value} onChange={(e) => setValue(e.target.value)} onBlur={save}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        className="text-2xl font-bold w-32 bg-background border border-border rounded px-1" />
    );
  }
  return (
    <p className="text-2xl font-bold cursor-pointer hover:text-primary" title="Clique para editar" onClick={() => setEditing(true)}>
      {value || placeholder}
    </p>
  );
};

export default EditableStat;
