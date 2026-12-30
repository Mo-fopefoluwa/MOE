import { Route, Routes } from 'react-router'
import AdminLayout from '../../layouts/AdminLayout'
import Resource from '../../components/admin/Resource'
import Overview from './Overview'
import { sections } from './sections'

export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        {Object.entries(sections).map(([path, config]) => <Route key={path} path={path} element={<Resource key={path} config={config} />} />)}
      </Route>
    </Routes>
  )
}
