import React from "react";
import { Upload } from "lucide-react";

interface ProfileAvatarProps {
  avatarUrl: string | null;
  nickname: string;
}

export const ProfileAvatar: React.FC<ProfileAvatarProps> = React.memo(
  ({ avatarUrl, nickname }) => (
    <div className="relative h-12 w-12 shrink-0 sm:h-16 sm:w-16">
      <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-primary text-xl font-black text-white sm:text-2xl">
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
      <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-game-surface bg-game-border text-gray-300 sm:h-6 sm:w-6">
        <Upload className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
      </span>
    </div>
  )
);

ProfileAvatar.displayName = "ProfileAvatar";
