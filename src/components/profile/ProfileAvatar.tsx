import React from "react";
import { Upload } from "lucide-react";

interface ProfileAvatarProps {
  avatarUrl: string | null;
  nickname: string;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = React.memo(
  ({ avatarUrl, nickname }) => (
    <div className="relative h-16 w-16 shrink-0">
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-primary text-2xl font-black text-white">
        {avatarUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatarUrl}
            alt={nickname}
            className="h-full w-full object-cover"
          />
        ) : (
          nickname.charAt(0).toUpperCase()
        )}
      </div>
      <span className="absolute -bottom-0.5 -right-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-game-surface bg-game-border text-gray-300">
        <Upload className="h-3 w-3" />
      </span>
    </div>
  )
);

ProfileAvatar.displayName = "ProfileAvatar";
