import { useState, useEffect } from "react";
import type { IUser } from "../models/userModels";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faEye, faSquarePlus } from "@fortawesome/free-regular-svg-icons";
import { faCancel, faCheck, faTrashAlt } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import ComponentModalConfirm from "../components/ComponentModalConfirm";
import ComponentModalViews from "../components/ComponentModalViews";


export default function PageDashboard() {
  const [users, setUsers] = useState<IUser[]>([]);
  const [msg, setMsg] = useState({ tipo: "", mensagem: "" });
  const [abrirModalConfirm, setAbrirModalConfirm] = useState(false);
  const [abrirModalViews, setAbrirModalViews] = useState(false);
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<IUser | null>(null);

  function fetchGetUser() {
    fetch("http://localhost:3000/users")
      .then((response) => response.json())
      .then((data) => setUsers(data))
      .catch((error) => console.error("Error fetching users:", error));
  }

  useEffect(() => {
    if (!abrirModalViews) {
      setUsuarioSelecionado(null);
    }
    if (!abrirModalConfirm) {
      setUsuarioSelecionado(null);
    }

  }, [abrirModalViews, abrirModalConfirm]);

  useEffect(() => {
    fetchGetUser();
  }, []);

  function fetchDeleteUser(id: number) {
    fetch(`http://localhost:3000/user/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (response.ok) {
          setMsg({ tipo: "sucesso", mensagem: "Usuário deletado com sucesso!" });
          fetchGetUser();
        } else {
          setMsg({ tipo: "erro", mensagem: "Erro ao deletar usuário." });
        }
      })
      .catch((error) => {
        console.error("Error deleting user:", error);
        setMsg({ tipo: "erro", mensagem: "Erro ao deletar usuário." });
      });
  }

  return (
    <div className="h-screen bg-gray-50 p-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-sm font-bold text-gray-800">Dashboard</h1>
          <Link to="/createUser" className="bg-blue-500 text-white text-sm font-medium px-4 py-2 rounded hover:bg-blue-400 transition-colors">
            <FontAwesomeIcon icon={faSquarePlus} className="mr-2" />
            Add
          </Link>
        </div>
        {(!abrirModalConfirm && !abrirModalViews) && (
          setTimeout(() => setMsg({ tipo: "", mensagem: "" }), abrirModalConfirm || abrirModalViews ? 4000 : 10000),
          <div className={`mb-4 px-4 py-2 rounded ${msg.tipo === "sucesso" ? "bg-green-100 text-green-700" : msg.tipo == "" ? "hidden" : "bg-red-100 text-red-700"}`}>
            {msg.mensagem}
          </div>
        )}

        <div className="bg-white rounded shadow  overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Photo</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Nome completo</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Telefone</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Email</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Status</th>
                <th className="text-left py-4 px-6 text-sm font-medium text-gray-400">Criado em</th>
                <th className="text-center py-4 px-6 text-sm font-medium text-gray-400">Operation</th>
              </tr>
            </thead>
            <tbody className="border-b text-start">
              {users.map((user) => (
                <tr className="border-gray-50 hover:bg-violet-50/30 transition-colors">
                  <td className="py-3 px-6">
                    <img src={`${user.imagem != 'default.png' ? `http://localhost:3000/uploads/avatars/${user.imagem}` : "../src/assets/default.png"}`} alt="img" className="w-10 h-10 rounded-xl object-cover" />
                  </td>
                  <td className="py-3 px-6 text-sm font-medium text-gray-800">
                    {user.nome}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {user.telefone}
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="py-3 px-6">
                    <span className={`inline-block px-1 rounded-full text-xs font-medium ${user.estado ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {user.estado ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                  <td className="py-3 px-6 text-sm text-gray-500">
                    {user.criado_em.substring(0, 10)}
                  </td>
                  <td className="flex items-center justify-center py-3 px-6 gap-x-4">
                    <Link
                      to={`/editUser/${user.id}`}
                      state={{ userData: user }} // Passa o objeto completo
                      className="text-gray-300 hover:text-gray-500 transition-colors"
                    >
                      <FontAwesomeIcon icon={faEdit} />
                    </Link>
                    <button onClick={() => {
                      setUsuarioSelecionado(user);
                      setMsg({ tipo: "confirmacao", mensagem: `Tem certeza que deseja deletar ${user.nome}?` });
                      setAbrirModalConfirm(true);
                    }} className="text-gray-300 hover:text-gray-500 transition-colors">
                      <FontAwesomeIcon icon={faTrashAlt} />
                    </button>
                    <button onClick={() => {
                      setUsuarioSelecionado(user);
                      setAbrirModalViews(true);
                    }} className="text-gray-300 hover:text-gray-500 transition-colors">
                      <FontAwesomeIcon icon={faEye} />
                    </button>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>

      {/* Modal para detalhes generico */}
      <ComponentModalViews isOpen={abrirModalViews} onClose={() => setAbrirModalViews(false)} user={usuarioSelecionado} />

      {/* Modal para confirmação de delete */}
      <ComponentModalConfirm isOpen={abrirModalConfirm} onClose={() => setAbrirModalConfirm(false)} mgs={msg}>
        <p>{msg.mensagem}</p>
        <div className="flex justify-end gap-x-4 mt-6">

          <button onClick={() => { setAbrirModalConfirm(false), setMsg({ tipo: "erro", mensagem: "Operacao de deleção imterrompida!" }) }} className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition-colors">
            Cancelar

            <FontAwesomeIcon icon={faCancel} className="mr-2" />
          </button>
          <button onClick={() => {
            setMsg({ tipo: "sucesso", mensagem: "Usuario deletado com sucesso!" });
            fetchDeleteUser(usuarioSelecionado?.id || 0);
            setAbrirModalConfirm(false);
          }} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors">
            Confirmar
            <FontAwesomeIcon icon={faCheck} className="mr-2" />
          </button>
        </div>
      </ComponentModalConfirm>

    </div>
  );
}