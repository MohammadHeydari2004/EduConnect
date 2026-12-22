import Button from "#/components/ui/Button.tsx";
import Modal from "#/components/ui/Modal.tsx";
import type { Announcement } from "#/types";
import { formatDateTime, getTargetDescription } from "#/utils";

interface AnnouncementViewModalProps {
  announcement: Announcement | null;
  getClassName: (classId: string) => string;
  getAuthorName: (authorId: string) => string;
  onClose: () => void;
  onMarkAsSeen: () => void;
  isMarkingSeen: boolean;
  canMarkAsSeen: boolean;
}

export default function AnnouncementViewModal({
  announcement,
  getClassName,
  getAuthorName,
  onClose,
  onMarkAsSeen,
  isMarkingSeen,
  canMarkAsSeen,
}: AnnouncementViewModalProps) {
  if (!announcement) return null;

  return (
    <Modal title={announcement.title} onClose={onClose}>
      <div className="max-h-[70vh] space-y-3 overflow-y-auto text-sm text-gray-700">
        <p>
          <span className="font-semibold">مخاطب:</span>{" "}
          {getClassName(announcement.classId)}
        </p>
        <p>
          <span className="font-semibold">دسترسی:</span>{" "}
          {getTargetDescription(announcement)}
        </p>
        <p>
          <span className="font-semibold">نویسنده:</span>{" "}
          {getAuthorName(announcement.authorId)}
        </p>
        <p className="text-xs text-gray-500">
          <span className="font-semibold">تاریخ:</span>{" "}
          {formatDateTime(announcement.createdAt)}
        </p>
        <hr className="my-2" />
        <p className="leading-relaxed whitespace-pre-wrap">
          {announcement.content}
        </p>

        <div className="flex items-center justify-end gap-2 border-t border-gray-100 pt-4">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isMarkingSeen}
          >
            بستن
          </Button>
          {canMarkAsSeen && (
            <Button onClick={onMarkAsSeen} isLoading={isMarkingSeen}>
              خوانده شد
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
