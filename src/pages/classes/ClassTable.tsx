import ClassCapacityBadge from "#/components/common/ClassCapacityBadge.tsx";
import Button from "#/components/ui/Button.tsx";
import MenuItem from "#/components/ui/MenuItem.tsx";
import StatusChip from "#/components/ui/StatusChip.tsx";
import Table from "#/components/ui/Table.tsx";
import { useMapById } from "#/hooks/useMapById.ts";
import type { ClassItem, User } from "#/types";
import {
  getEffectiveStatus,
  getStatusLabel,
  getUserNameFromMap,
} from "#/utils";
import { Link, useNavigate } from "react-router";

interface ClassTableProps {
  classes: ClassItem[];
  users: User[];
  canManageClass: boolean;
  onEdit: (c: ClassItem) => void;
  onToggleStatus: (c: ClassItem) => void;
  onDelete: (c: ClassItem) => void;
}

function ClassTable({
  classes,
  users,
  canManageClass,
  onEdit,
  onToggleStatus,
  onDelete,
}: ClassTableProps) {
  const navigate = useNavigate();

  const userMap = useMapById(users);

  const columns = [
    {
      key: "title",
      title: "عنوان",
      width: "24%",
      render: (c: ClassItem) => (
        <Link
          to={`/classes/${c.id}`}
          className="font-medium text-blue-600 hover:underline"
        >
          {c.title || "(بدون عنوان)"}
        </Link>
      ),
    },
    {
      key: "teacherId",
      title: "استاد",
      width: "16%",
      render: (c: ClassItem) => getUserNameFromMap(userMap, c.teacherId),
    },
    {
      key: "capacity",
      title: "ظرفیت",
      width: "8%",
      render: (c: ClassItem) => <ClassCapacityBadge classItem={c} />,
    },
    {
      key: "status",
      title: "وضعیت",
      width: "11%",
      render: (c: ClassItem) => (
        <span title={getStatusLabel(getEffectiveStatus(c))}>
          <StatusChip status={getEffectiveStatus(c)} />
        </span>
      ),
    },
    ...(canManageClass
      ? [
          {
            key: "actions",
            title: "عملیات",
            width: "41%",
            render: (c: ClassItem) => (
              <div className="w-full flex flex-wrap justify-center gap-2">
                {canManageClass && (
                  <>
                    <Button variant="secondary" onClick={() => onEdit(c)}>
                      ویرایش
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => onToggleStatus(c)}
                    >
                      {c.status === "active" ? "غیرفعال کردن" : "فعال کردن"}
                    </Button>
                    <Button variant="danger" onClick={() => onDelete(c)}>
                      حذف
                    </Button>
                  </>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <Table
      getRowKey={(c) => c.id}
      getRowLabel={(c: ClassItem) => c.title || "(بدون عنوان)"}
      columns={columns}
      data={classes}
      renderMobileCard={(c: ClassItem) => {
        return (
          <div className="space-y-2 text-right">
            <div className="flex items-center justify-between gap-2">
              <Link
                to={`/classes/${c.id}`}
                className="text-base font-bold text-blue-600 hover:underline"
              >
                {c.title || "(بدون عنوان)"}
              </Link>
              <StatusChip status={getEffectiveStatus(c)} />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600">
              <span>
                <span className="text-gray-500">استاد:</span>{" "}
                {getUserNameFromMap(userMap, c.teacherId)}
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="text-gray-500">ظرفیت:</span>{" "}
                <ClassCapacityBadge classItem={c} />
              </span>
            </div>
          </div>
        );
      }}
      renderMobileActions={(c: ClassItem) => (
        <>
          <MenuItem
            label="جزئیات"
            onAction={() => navigate(`/classes/${c.id}`)}
          />
          {canManageClass && (
            <>
              <MenuItem label="ویرایش" onAction={() => onEdit(c)} />
              <MenuItem
                label={c.status === "active" ? "غیرفعال کردن" : "فعال کردن"}
                onAction={() => onToggleStatus(c)}
              />
              <MenuItem label="حذف" danger onAction={() => onDelete(c)} />
            </>
          )}
        </>
      )}
    />
  );
}

export default ClassTable;
