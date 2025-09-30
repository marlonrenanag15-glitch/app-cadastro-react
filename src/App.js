import React, { useState, useEffect, createContext, useContext } from 'react';

// Importações do Firebase - necessárias para a aplicação
import { initializeApp } from "firebase/app";
import { 
    getAuth, 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword, 
    onAuthStateChanged,
    signOut 
} from "firebase/auth";
import { 
    getFirestore, 
    doc, 
    setDoc, 
    getDoc 
} from "firebase/firestore";

// Importações do React Router Dom - necessárias para a navegação
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate,
} from 'react-router-dom';

// --- CONFIGURAÇÃO DO FIREBASE ---
// Suas chaves do Firebase foram inseridas aqui.
const firebaseConfig = {
  apiKey: "AIzaSyAV2wqU9Xfa6UJZZi9RJo_bQEC1G_o5qBM",
  authDomain: "cadastro-react-app.firebaseapp.com",
  projectId: "cadastro-react-app",
  storageBucket: "cadastro-react-app.firebasestorage.app",
  messagingSenderId: "173083984337",
  appId: "1:173083984337:web:f34fa45f284e9649e2e0f0",
  measurementId: "G-E1977RYXR3"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- CONTEXTO DE AUTENTICAÇÃO ---
// Para compartilhar o estado do usuário logado entre os componentes
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    // Limpa o listener quando o componente é desmontado
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100">
            <div className="text-xl font-semibold">Carregando...</div>
        </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook customizado para facilitar o acesso ao contexto
const useAuth = () => {
  return useContext(AuthContext);
};


// --- PÁGINA 1: CADASTRO ---
const Cadastro = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [nome, setNome] = useState('');
  const [sobrenome, setSobrenome] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  const handleCadastro = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!email || !senha || !nome || !sobrenome || !dataNascimento) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    try {
      // 1. Criar usuário no Firebase Authentication
      const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
      const user = userCredential.user;

      // 2. Gravar dados adicionais no Firestore
      const userDocRef = doc(db, 'usuarios', user.uid);
      await setDoc(userDocRef, {
        nome: nome,
        sobrenome: sobrenome,
        dataNascimento: dataNascimento,
        email: email // Opcional, mas útil ter o email aqui também
      });
      
      setSuccess('Usuário cadastrado com sucesso! Redirecionando para o login...');
      setTimeout(() => navigate('/login'), 2000);

    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        setError('Este e-mail já está em uso.');
      } else if (err.code === 'auth/weak-password') {
        setError('A senha deve ter no mínimo 6 caracteres.');
      } else {
        setError('Ocorreu um erro ao cadastrar. Tente novamente.');
      }
      console.error("Erro no cadastro:", err);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-gray-800">Criar Conta</h2>
        
        <form onSubmit={handleCadastro} className="space-y-4">
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Nome"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            value={sobrenome}
            onChange={(e) => setSobrenome(e.target.value)}
            placeholder="Sobrenome"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
           <input
            type="date"
            value={dataNascimento}
            onChange={(e) => setDataNascimento(e.target.value)}
            placeholder="Data de Nascimento"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-500"
          />
          <button type="submit" className="w-full px-4 py-2 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors">
            Cadastrar
          </button>
        </form>

        {error && <p className="mt-4 text-center text-red-500">{error}</p>}
        {success && <p className="mt-4 text-center text-green-500">{success}</p>}

        <p className="text-sm text-center text-gray-600">
          Já tem uma conta? <Link to="/login" className="font-medium text-blue-600 hover:underline">Faça login</Link>
        </p>
      </div>
    </div>
  );
};


// --- PÁGINA 2: LOGIN ---
const Login = () => {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !senha) {
      setError('Por favor, preencha e-mail e senha.');
      return;
    }
    
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      navigate('/'); // Navega para a página principal após o login
    } catch (err) {
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        setError('E-mail ou senha inválidos. Verifique seus dados.');
      } else {
        setError('Ocorreu um erro ao fazer login.');
      }
      console.error("Erro no login:", err);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-gray-800">Login</h2>
        
        <form onSubmit={handleLogin} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-mail"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Senha"
            className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="submit" className="w-full px-4 py-2 font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors">
            Acessar
          </button>
        </form>

        {error && <p className="mt-4 text-center text-red-500">{error}</p>}

        <p className="text-sm text-center text-gray-600">
          Não tem uma conta? <Link to="/cadastro" className="font-medium text-blue-600 hover:underline">Cadastre-se</Link>
        </p>
      </div>
    </div>
  );
};


// --- PÁGINA 3: PRINCIPAL ---
const Principal = () => {
  const { user } = useAuth();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserData = async () => {
      if (user) {
        try {
          const userDocRef = doc(db, 'usuarios', user.uid);
          const docSnap = await getDoc(userDocRef);

          if (docSnap.exists()) {
            setUserData(docSnap.data());
          } else {
            console.log("Nenhum documento encontrado para este usuário!");
          }
        } catch (error) {
          console.error("Erro ao buscar dados do usuário:", error);
        } finally {
            setLoading(false);
        }
      }
    };

    fetchUserData();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login'); // Redireciona para login após sair
    } catch (error) {
      console.error("Erro ao fazer logout:", error);
    }
  };
  
  const formatarData = (dataString) => {
    if (!dataString) return 'Não informado';
    const [ano, mes, dia] = dataString.split('-');
    return `${dia}/${mes}/${ano}`;
  }

  if (loading) {
     return <div className="text-center p-10">Carregando dados do usuário...</div>
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
        <div className="w-full max-w-lg p-8 text-center bg-white rounded-lg shadow-xl">
            <h1 className="text-3xl font-bold text-gray-800 mb-4">Página Principal</h1>
            {userData ? (
            <div className="space-y-3 text-lg text-gray-700">
                <p>Bem-vindo(a), <span className="font-semibold">{userData.nome} {userData.sobrenome}</span>!</p>
                <p>Seu e-mail é: <span className="font-semibold">{userData.email}</span></p>
                <p>Data de Nascimento: <span className="font-semibold">{formatarData(userData.dataNascimento)}</span></p>
            </div>
            ) : (
            <p>Não foi possível carregar os dados do usuário.</p>
            )}
            <button 
            onClick={handleLogout} 
            className="mt-8 w-full max-w-xs px-4 py-2 font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors"
            >
            Sair
            </button>
      </div>
    </div>
  );
};

// --- ARQUIVO DE ROTAS (SIMULADO) ---
// Em um projeto maior, este componente estaria em seu próprio arquivo (ex: routes.js)
const AppRoutes = () => {
  const { user } = useAuth();
  
  return (
    <Routes>
       {/* Rota de Login: Acessível a todos */}
       <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />

       {/* Rota de Cadastro: Acessível a todos */}
       <Route path="/cadastro" element={!user ? <Cadastro /> : <Navigate to="/" />} />

       {/* Rota Principal: Protegida, só acessível se o usuário estiver logado */}
       <Route 
         path="/" 
         element={user ? <Principal /> : <Navigate to="/login" />} 
       />
       
       {/* Rota Padrão: Redireciona para a principal se logado, senão para login */}
       <Route 
         path="*" 
         element={<Navigate to="/" />} 
       />
    </Routes>
  );
};


// --- COMPONENTE PRINCIPAL DA APLICAÇÃO ---
export default function App() {
  return (
    // O BrowserRouter gerencia o histórico de navegação
    <BrowserRouter>
      {/* O AuthProvider gerencia o estado de autenticação */}
      <AuthProvider>
         {/* O AppRoutes define qual página renderizar com base na URL */}
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

