import { Route, Routes } from 'react-router'
import AdminLayout from '../../layouts/AdminLayout'
import Resource from '../../components/admin/Resource'
import Settings from './Settings'
import Reports from './Reports'
import Overview from './Overview'
import Admins from './Admins'
import { sections } from './sections'

export default function AdminApp() {
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={<Overview />} />
        <Route path="reports" element={<Reports />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admins" element={<Admins />} />
        {Object.entries(sections).map(([path, config]) => <Route key={path} path={path} element={<Resource key={path} config={config} />} />)}
      </Route>
    </Routes>
  )
}
