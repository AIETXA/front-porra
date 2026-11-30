import { useState } from 'react'
import axios from 'axios'


function FormularioPorra() {
    const [ mensajeError, setMensajeError ] = useState('')
    const [ guardando, setGuardando ] = useState(false)

    const apiUrl = import.meta.env.VITE_API_URL;

    const handleSubmit = async (e) => {
        e.preventDefault()

        setMensajeError('')

        const form = e.target;
        const datos = new FormData(form)
        const dorsales = []

    for(let i = 0; i < 15; i ++) {
        const d = datos.get(`dorsal-${i}`)
        if(d) dorsales.push(Number(d))

    }

    if(dorsales.length !==15){
        setMensajeError('Debes ingresar 15 dorsales')
        return;
    }

    if (dorsales.some(d => !Number.isInteger(d) || d <= 0)) {
        setMensajeError('Los dorsales deben ser números enteros positivos')
        return;
    }

    const dorsalesSet = new Set()
    const repetidos = []

    dorsales.forEach(d => {
        if(dorsalesSet.has(d)){
            repetidos.push(d)
        } else {
            dorsalesSet.add(d)
        }
    })

    if(repetidos.length) {
        setMensajeError(`Hay dorsales repetidos:  ${[...new Set(repetidos)].join(', ')}`)
        return;
    }

    const nombre = datos.get('nombre').trim()

    if (!nombre) {
            setMensajeError('Debes ingresar un nombre para tu porra')
            return;
    }

    const payload = {
        nombre: nombre,
        
        dorsales: dorsales.sort((a, b) => a - b)
    }

    

    const token = localStorage.getItem('authToken');
    setGuardando(true)

    try {
        if(token === 'invitado_demo_porra') {
       
            const respuesta = await axios.get(
                `${apiUrl}/corredores/`
            )
            
            const corredoresDisponibles = respuesta.data;

            const corredoresSeleccionados = payload.dorsales.map(dorsal => {
                const corredorEncontrado = corredoresDisponibles.find(
                    c => Number(c.dorsal) === dorsal
                )

                return {
                    dorsal: dorsal,
                    corredor: corredorEncontrado
                }
            })

            const dorsalesInvalidos = corredoresSeleccionados
            .filter(c => !c.corredor)
            .map(c => c.dorsal)

            if(dorsalesInvalidos.length > 0) {
                setMensajeError(
                    `Los siguientes dorsales no existen: ${dorsalesInvalidos.join(', ')}`
                )
                return;
            }

            const porrasCreadasPrevias = JSON.parse(localStorage.getItem('porras_creadas_demo')) || [];
               

            const nuevaPorraDemo = {
                id: Date.now(), 
                nombre: payload.nombre,
                corredores: corredoresSeleccionados.map(c => ({
                    corredor: c.corredor
                
                }))
            };

    
    
        porrasCreadasPrevias.push(nuevaPorraDemo);
        localStorage.setItem('porras_creadas_demo', JSON.stringify(porrasCreadasPrevias));
        
        window.location.href = '/dashboard/user';
        return;
    }


    await axios.post(`${apiUrl}/api/porras`, payload, {
    headers: {
        Authorization: 'Bearer ' + token
    }
    })

    window.location.href = '/dashboard/user';

    } catch(err) {
        console.error(err);

        setMensajeError(
            'No se pudo crear la porra. Inténtalo nuevamente.'
        )

    } finally {
        setGuardando(false)
    }    
    }



    return (
        <form className="porra" onSubmit={handleSubmit}>
        <div className="nav-inscripcion">
            <input 
            type="text" 
            name="nombre" 
            placeholder="Ingresá el nombre de tu porra" 
            style={{ height:'100%', width:'100%', padding:'8px'}}/>
            <p>Datos de contacto</p>
            <input 
            type="email" 
            name="email" 
            placeholder="Tu correo electrónico"/>
            <input 
            type="tel" 
            name="telefono" 
            placeholder="Tu teléfono"/>
        
        <h3>Ingresá los dorsales, en orden ascendente, de los 15 corredores que elegiste</h3>
            {[...Array(15)].map((_, i) => (
            <input
                key={i}
                type="number"
                name={`dorsal-${i}`}
                placeholder={`Dorsal #${i + 1}`}
                min="1"
                step="1"
                required
                style={{ marginBottom: '4px' }}
            />
            ))}
        
        <button 
        className="crear-porra" 
        type="submit"
        disabled={guardando}
        > 
        {guardando ? 'Creando...' : 'Crear'}
        </button>  

        {mensajeError && (
            <p style={{ 
                color: 'red', 
                marginTop: '8px' 
            }}>
                {mensajeError}
            </p>
        )} 
        </div>
        </form>
    )
}


    export default FormularioPorra