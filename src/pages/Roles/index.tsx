import { useEffect, useMemo, useState } from 'react';
import { Alert, Card, Select, Space, Tag, Typography, message } from 'antd';
import { api } from '../../services/api';

type Permission = { id: string; code: string; name: string; module: string };
type Role = { id: string; code: string; name: string; permissions: string[] };

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [selectedRoleCode, setSelectedRoleCode] = useState<string>();

  useEffect(() => {
    void Promise.all([api.get('/roles'), api.get('/rbac/permissions')]).then(([roleResponse, permissionResponse]) => {
      const availableRoles: Role[] = roleResponse.data.data;
      setRoles(availableRoles);
      setPermissions(permissionResponse.data.data);
      setSelectedRoleCode(availableRoles.some(role => role.code === 'STAFF')
        ? 'STAFF'
        : availableRoles[0]?.code);
    }).catch(error => message.error(error.response?.data?.message ?? 'Không thể tải vai trò và permissions'));
  }, []);

  const selectedRole = roles.find(role => role.code === selectedRoleCode);
  const permissionsByModule = useMemo(() => {
    const selectedCodes = new Set(selectedRole?.permissions ?? []);
    return permissions
      .filter(permission => selectedCodes.has(permission.code))
      .sort((left, right) => left.module.localeCompare(right.module) || left.code.localeCompare(right.code))
      .reduce<Record<string, Permission[]>>((groups, permission) => {
        (groups[permission.module] ??= []).push(permission);
        return groups;
      }, {});
  }, [permissions, selectedRole]);

  return <Space direction="vertical" size="middle" className="w-full">
    <div>
      <Typography.Title level={3}>Permissions</Typography.Title>
      <Typography.Text type="secondary">
        Chọn một role để xem các quyền mặc định. Quyền thực tế của từng tài khoản có thể được tùy chỉnh riêng tại Quản lý người dùng.
      </Typography.Text>
    </div>
    <Select
      className="w-full max-w-md"
      value={selectedRoleCode}
      onChange={setSelectedRoleCode}
      placeholder="Chọn role"
      options={roles.map(role => ({ value: role.code, label: `${role.name} (${role.code})` }))}
    />
    {selectedRole && <Card title={`${selectedRole.name} (${selectedRole.code})`}>
      {selectedRole.code === 'ADMIN' && <Alert className="mb-4" type="info" showIcon
        message="Admin luôn có toàn quyền hệ thống." />}
      {Object.entries(permissionsByModule).map(([module, modulePermissions]) => (
        <div key={module} className="mb-4 last:mb-0">
          <Typography.Text strong>{module}</Typography.Text>
          <div className="mt-2">
            <Space wrap>
              {modulePermissions.map(permission => (
                <Tag key={permission.code} color={permission.code === '*' ? 'gold' : 'blue'}>
                  {permission.name} ({permission.code})
                </Tag>
              ))}
            </Space>
          </div>
        </div>
      ))}
    </Card>}
  </Space>;
}
