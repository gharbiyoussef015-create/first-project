import { supabase } from './src/assets/supabase.js'



import { useState, useEffect } from 'react';

function Login(){
 
 
    const [email, setEmail] = useState('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [error,setError] = useState('');
    
  
    const [darkmode , setDarkmode]=useState(false)




    const submit = async (formData) => {
    const email = formData.get("email")
    const password = formData.get("password")
    setError('');

    const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
    })

    if (error) {
        setError(error.message)
    } else {
        setEmail(email)
        setIsLoggedIn(true)
    }
}




    // DASHBOARD
    const [tasks, setTasks] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterPriority, setFilterPriority] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterDate, setFilterDate] = useState('');
 
    useEffect(() => {
    if (isLoggedIn) {
        async function loadTasks() {
            const { data, error } = await supabase
                .from('tasks')
                .select('*')
            
            if (error) {
                console.log('error:', error)
            } else {
                setTasks(data)
            }
        }
        loadTasks()
    }
}, [isLoggedIn]);
 
    if (isLoggedIn) {
        //add task to supabase

        async function addTask() {
    const { data, error } = await supabase
        .from('tasks')
        .insert({
            title: '',
            description: '',
            status: '',
            priority: ''
        })
        .select()

    if (error) {
        console.log('error:', error)
    } else {
        setTasks(prev => [...prev, data[0]])
    }
}



        async function clearAllTasks() {
            const { error } = await supabase
                .from('tasks')
                .delete()
                .neq('id', 0)  // this means "delete where id is not 0" = delete everything
            
                if (!error) {
                    setTasks([])
    }
}
 
        function toggleDarkMode() {
            setDarkmode(prev => !prev);
        }

        async function updateTask(taskId, field, value) {
            const { error } = await supabase
            .from('tasks')
            .update({ [field]: value })
            .eq('id', taskId)  // "where id equals taskId"
        
            if (!error) {
                setTasks(prev => prev.map(task =>
                    task.id === taskId ? { ...task, [field]: value } : task
                ))
    }
}

        const filteredTasks = tasks
            .filter(task => {
                const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase());
                const matchesStatus = !filterStatus || task.status === filterStatus;
                const matchesPriority = !filterPriority || task.priority === filterPriority;
                const matchesCategory = !filterCategory || task.category === filterCategory;
                const matchesDate = !filterDate || task.date === filterDate;
                
                return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesDate;
            });

        return (
            <div style={{ backgroundColor: darkmode ? "#f8fafc" : "#222222" }} className="dashboard">
                <button className="mode-btn" onClick={toggleDarkMode}>{darkmode? "Dark":"Light"} mode</button>
                <h1 style={{ color: darkmode ? "#222222" : "#f8fafc" }}>📋 Task Manager Dashboard</h1>

                <div className="user-info">
                    <p>Logged in as: <strong>{email}</strong></p>
                    <button onClick={() => setIsLoggedIn(false)} className="logout-btn">
                        Logout
                    </button>
                </div>

                <div className="tasks-preview">
                    <div className='filter'>
                        <input
                            type="text"
                            placeholder='search...'
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        
                        <label>Status:
                            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                                <option value="">All Status</option>
                                <option value="to-do">to-do</option>
                                <option value="in progress">in progress</option>
                                <option value="finished">finished</option>
                                <option value="cancelled">cancelled</option>
                            </select>
                        </label>
                        
                        <label>Priority:
                            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value)}>
                                <option value="">All Priorities</option>
                                <option value="low">Low Priority</option>
                                <option value="medium">Medium Priority</option>
                                <option value="high">High Priority</option>
                            </select>
                        </label>
                        
                        <label>Category:
                            <select value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
                                <option value="">All Categories</option>
                                <option value="Personnel">Personnel</option>
                                <option value="Travail">work</option>
                                <option value="Autre">Other</option>
                            </select>
                        </label>
                        
                        <label>Date:
                            <input
                                type="date"
                                value={filterDate}
                                onChange={(e) => setFilterDate(e.target.value)}
                            />
                        </label>
                    </div>
                    <button onClick={addTask}>new task</button>
                    <button onClick={clearAllTasks}>delete all tasks</button>
                    <div>
                        {filteredTasks.map(task => (
                            <div className="task-item" key={task.id}>
                                <input
                                    type="text"
                                    placeholder="title"
                                    value={task.title}
                                    onChange={(e) => updateTask(task.id, 'title', e.target.value)}
                                />
                                <button onClick={
                                    () => {
                                        supabase
                                        .from('tasks')
                                        .delete()
                                        .eq('id', task.id)
                                        .then(({ error }) => {
                                            if (!error) {
                                                setTasks(prev => prev.filter(t => t.id !== task.id))
                                            }
                                        })}
                                }
                                    >×</button> 
                                    <div>
                                 <textarea
                                    rows="3"
                                    cols="23"
                                    placeholder='description...'
                                    value={task.description}
                                    onChange={(e) => updateTask(task.id, 'description', e.target.value)}
                                 ></textarea>
                                    </div>
                                 <div className='listes'>
                                    <label htmlFor="">date limite:
                                        <input
                                            type="date"
                                            value={task.date}
                                            onChange={(e) => updateTask(task.id, 'date', e.target.value)}
                                        />
                                    </label>
                                    <label htmlFor="">priority:
                                    <select
                                        name="priority"
                                        value={task.priority}
                                        onChange={(e) => updateTask(task.id, 'priority', e.target.value)}
                                    >
                                        <option value="" disabled>Priorités</option>
                                        <option value="low">Low Priority</option>
                                        <option value="medium">Medium Priority</option>
                                        <option value="high">High Priority</option>
                                    </select>
                                    </label>
 
                                    <label htmlFor="">categorie:
                                    <select
                                        name="categorie"
                                        value={task.category}
                                        onChange={(e) => updateTask(task.id, 'category', e.target.value)}
                                    >
                                        <option value="" disabled>Catégories</option>
                                        <option value="Personnel">Personnel</option>
                                        <option value="Travail">work</option>
                                        <option value="Autre">Other</option>
                                    </select>
                                    </label>
                                    <label htmlFor="">status:
                                    <select
                                        name="status"
                                        value={task.status}
                                        onChange={(e) => updateTask(task.id, 'status', e.target.value)}
                                    >
                                        <option value="" disabled>Status</option>
                                        <option value="to-do">to-do</option>
                                        <option value="in progress">in progress</option>
                                        <option value="finished">finished</option>
                                        <option value="cancelled">cancelled</option>
                                    </select>
                                    </label>
                                 </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }
 
 

    return(
        <div id="container">
            <div id="login-left">
                <div>
                    <h1>Welcome!</h1>
                    <div className="features">
                        <h4>suivis des taches</h4>
                        <p>organiser vos taches par categorie</p>
                    </div>
                    <div className="features">
                        <h4>priorites</h4>
                        <p>identifiez les taches urgents</p>
                    </div>
                    <div className="features">
                        <h4>statistiques</h4>
                        <p>visualiser votre productivite</p>
                    </div>
                </div>
            </div>
            <div id="login-right">
 
                <form action={submit} id="form">
                    <div id="informations">
                        <h2>Connexion</h2>
                        <div className="input-group">
                            <label htmlFor="email">Email:
 
                            <input
                                type="email"
                                id="email"
                                required
                                placeholder="example@gmail.com"
                                name='email'
                            />
                            </label>
                        </div>
                        <div className="input-group">
                            <label htmlFor="pass">Password:
 
                            <input
                                type="password"
                                id="pass"
                                required
                                placeholder="password"
                                name='password'
                            />
                            </label>
 
                                {error && (<div className="error-message">❌{error}</div>)}
                        </div>
                        <div id="submit">
                            <button type="submit" id="submit-btn">Log In</button>
                            <span><a href="#">forgot password?</a></span>
                        </div>
                        <div id="other-options">
                            <span id="create-acc"><a href="#">dont have an account?</a></span>
                            <div id="other">
                                <span>or</span>
                                <div id="other-ways">
                                    <button type="button" className="log google">log in with google</button>
                                    <button type="button" className="log github">log in with github</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Login;