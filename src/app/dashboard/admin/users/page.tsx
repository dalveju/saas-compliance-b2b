"use client";

import { useEffect, useState } from "react";
import { fetchUsersAction, resetPasswordAction, createUserAction, deleteUserAction } from "@/app/actions/userManagement";
import { importUsersAction } from "@/app/actions/importUsers";

export default function UserManagementPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<string | null>(null);

  // Formulário
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  // Importação em Lote
  const [showImport, setShowImport] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importLoading, setImportLoading] = useState(false);

  const loadUsers = () => {
    fetchUsersAction().then(res => {
      if (res.success) setUsers(res.data);
      setLoading(false);
    }).catch(err => {
      setErrorState(err.message || "Erro ao carregar colaboradores.");
      setLoading(false);
    });
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newEmail) return alert("Preencha todos os campos.");
    setFormLoading(true);
    try {
      const res = await createUserAction(newName, newEmail);
      if (res.success) {
        alert("Colaborador criado com sucesso! Senha padrão: mudar123");
        setShowForm(false);
        setNewName("");
        setNewEmail("");
        loadUsers();
      }
    } catch (err: any) {
      alert("Erro ao criar colaborador: " + err.message);
    }
    setFormLoading(false);
  };

  const handleResetPassword = async (userId: string, name: string) => {
    if (!confirm(`Deseja realmente resetar a senha de ${name} para 'mudar123'? O usuário será forçado a criar uma nova senha no próximo login.`)) {
      return;
    }

    setActionLoading(userId);
    try {
      const res = await resetPasswordAction(userId);
      if (res.success) {
        alert(`Senha de ${name} resetada com sucesso para 'mudar123'.`);
        setUsers(users.map(u => u.id === userId ? { ...u, mustChangePassword: true } : u));
      }
    } catch (err: any) {
      alert("Erro ao resetar senha: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteUser = async (userId: string, name: string) => {
    if (!confirm(`TEM CERTEZA que deseja APAGAR DEFINITIVAMENTE o colaborador ${name}? Isso excluirá todos os certificados, assinaturas e histórico dele do sistema. Esta ação não tem volta.`)) {
      return;
    }

    setActionLoading(userId);
    try {
      const res = await deleteUserAction(userId);
      if (res.success) {
        setUsers(users.filter(u => u.id !== userId));
      }
    } catch (err: any) {
      alert("Erro ao apagar colaborador: " + err.message);
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <div className="p-8 text-white font-sans">Carregando colaboradores...</div>;
  if (errorState) return <div className="p-8 text-red-500 font-sans font-bold">Acesso Negado: {errorState}</div>;

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto font-sans">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-serif text-doe">Gestão de Colaboradores</h1>
          <p className="text-gray-400">Gerencie acessos e resete senhas da sua equipe.</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => { setShowImport(!showImport); setShowForm(false); }}
            className="bg-navy border border-gray-600 text-gray-300 font-bold px-4 py-2 rounded text-sm hover:border-doe transition-colors"
          >
            {showImport ? "Cancelar" : "Importar CSV"}
          </button>
          <button 
            onClick={() => { setShowForm(!showForm); setShowImport(false); }}
            className="bg-doe text-navy font-bold px-4 py-2 rounded text-sm hover:bg-yellow-600 transition-colors"
          >
            {showForm ? "Cancelar" : "+ Novo Colaborador"}
          </button>
        </div>
      </div>

      {showImport && (
        <form onSubmit={async (e) => {
          e.preventDefault();
          if (!importFile) return alert("Selecione um arquivo .csv ou .xlsx");
          setImportLoading(true);
          const formData = new FormData();
          formData.append("file", importFile);
          try {
            const res = await importUsersAction(formData);
            if (res.success) {
              alert(`Importação concluída! ${res.inserted} inseridos, ${res.duplicated} ignorados (já existiam). Senha padrão: mudar123`);
              setShowImport(false);
              setImportFile(null);
              loadUsers();
            }
          } catch (err: any) {
            alert("Erro na importação: " + err.message);
          }
          setImportLoading(false);
        }} className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg mb-8 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Selecione a Planilha (CSV ou XLSX)</label>
            <input 
              type="file" 
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              required
              onChange={e => setImportFile(e.target.files?.[0] || null)}
              className="w-full text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-800 file:text-doe hover:file:bg-gray-700" 
            />
            <p className="text-xs text-gray-500 mt-2">A planilha deve conter a coluna <b>Email</b> (obrigatória) e opcionalmente <b>Nome</b>.</p>
          </div>
          <button 
            type="submit" 
            disabled={importLoading || !importFile}
            className="bg-doe text-navy font-bold px-8 py-3 rounded hover:bg-yellow-600 transition-colors disabled:opacity-50"
          >
            {importLoading ? "Importando..." : "Processar Planilha"}
          </button>
        </form>
      )}

      {showForm && (
        <form onSubmit={handleCreateUser} className="bg-navy border border-gray-800 p-6 rounded-xl shadow-lg mb-8 flex gap-4 items-end">
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Nome Completo</label>
            <input 
              type="text" 
              required
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="w-full bg-black border border-gray-800 text-white rounded p-3 focus:outline-none focus:border-doe" 
              placeholder="Ex: João da Silva"
            />
          </div>
          <div className="flex-1">
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">E-mail</label>
            <input 
              type="email" 
              required
              value={newEmail}
              onChange={e => setNewEmail(e.target.value)}
              className="w-full bg-black border border-gray-800 text-white rounded p-3 focus:outline-none focus:border-doe" 
              placeholder="joao@empresa.com"
            />
          </div>
          <button 
            type="submit" 
            disabled={formLoading}
            className="bg-green-900 text-green-400 border border-green-800 font-bold px-8 py-3 rounded hover:bg-green-800 transition-colors disabled:opacity-50"
          >
            {formLoading ? "Salvando..." : "Salvar Colaborador"}
          </button>
        </form>
      )}

      <div className="bg-navy border border-gray-800 rounded-xl shadow-lg overflow-x-auto">
        <table className="w-full text-left text-white">
          <thead className="bg-obsidian border-b border-gray-800">
            <tr>
              <th className="p-4 font-bold text-gray-300">Nome</th>
              <th className="p-4 font-bold text-gray-300">E-mail</th>
              <th className="p-4 font-bold text-gray-300">Cargo (Role)</th>
              <th className="p-4 font-bold text-gray-300">Status da Senha</th>
              <th className="p-4 font-bold text-gray-300 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className="border-b border-gray-800 hover:bg-black/50 transition-colors">
                <td className="p-4 font-bold">{user.name}</td>
                <td className="p-4 text-gray-400">{user.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    user.role === 'GESTOR' ? 'bg-doe/20 text-doe border border-doe/50' : 'bg-gray-800 text-gray-300'
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="p-4">
                  {user.mustChangePassword ? (
                    <span className="text-yellow-500 text-sm font-bold flex items-center gap-2">
                      ⚠️ Resetada (Pendente Troca)
                    </span>
                  ) : (
                    <span className="text-green-500 text-sm font-bold flex items-center gap-2">
                      ✅ Ativa e Pessoal
                    </span>
                  )}
                </td>
                <td className="p-4 text-right flex justify-end gap-2">
                  <button 
                    onClick={() => handleResetPassword(user.id, user.name)}
                    disabled={actionLoading === user.id}
                    className="bg-yellow-900/30 text-yellow-500 border border-yellow-800/50 px-3 py-1 rounded text-xs hover:bg-yellow-900/50 transition-colors disabled:opacity-50 font-bold"
                  >
                    {actionLoading === user.id ? "..." : "Resetar"}
                  </button>
                  <button 
                    onClick={() => handleDeleteUser(user.id, user.name)}
                    disabled={actionLoading === user.id}
                    className="bg-red-900/30 text-red-400 border border-red-800/50 px-3 py-1 rounded text-xs hover:bg-red-900/50 transition-colors disabled:opacity-50 font-bold"
                  >
                    Apagar
                  </button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">Nenhum colaborador encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
