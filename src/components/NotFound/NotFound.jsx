import './NotFound.css'

export default function NotFound () {
  return (
    <div className="not-found-view">
      <div className="not-found-card">
        <p className="not-found-code">404</p>
        <h1 id="not-found-title">Página no encontrada</h1>
        <p className='not-found-text'>La dirección que buscas no existe o fue movida.</p>
      </div>
    </div>
  )
}
