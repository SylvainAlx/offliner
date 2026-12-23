import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { downloadBlob, slugify } from "../../utils/download";
import {
  CARD_HEIGHT,
  CARD_WIDTH,
  renderNationCard,
  type NationCardContent,
} from "../../utils/nationCard";
import Button from "../ui/Button";

interface Picture {
  blob: Blob;
  url: string;
}

/**
 * The calling card, with the buttons to send it. The picture is ready before
 * the tap: a phone only opens its share sheet right after one.
 */
export default function NationCard({
  content,
  canSend = true,
}: {
  content: NationCardContent;
  /** An example is only looked at. */
  canSend?: boolean;
}) {
  const { t } = useTranslation("nation");
  const [picture, setPicture] = useState<Picture | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  // The game moves on every second: only a change on the card draws it again.
  const key = JSON.stringify(content);

  useEffect(() => {
    let isCurrent = true;
    let url: string | null = null;
    renderNationCard(JSON.parse(key) as NationCardContent)
      .then((blob) => {
        if (!isCurrent) return;
        url = URL.createObjectURL(blob);
        setPicture({ blob, url });
      })
      .catch(() => {
        if (isCurrent) setStatus(t("card.failed"));
      });
    return () => {
      isCurrent = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [key, t]);

  const fileName = `nation-${slugify(content.name) || "offliner"}.png`;
  const file = picture && new File([picture.blob], fileName, { type: "image/png" });
  const canShare =
    file !== null &&
    typeof navigator.share === "function" &&
    navigator.canShare?.({ files: [file] }) === true;

  async function share() {
    if (!file) return;
    try {
      await navigator.share({ files: [file], text: t("card.shareText", { name: content.name }) });
      setStatus(null);
    } catch (error) {
      // Closing the share sheet is not an error.
      if (error instanceof DOMException && error.name === "AbortError") return;
      setStatus(t("card.shareFailed"));
    }
  }

  return (
    <div className="flex w-full flex-col gap-3">
      {picture ? (
        <img
          className="block h-auto w-full rounded-xl shadow-(--shadow-md)"
          src={picture.url}
          width={CARD_WIDTH}
          height={CARD_HEIGHT}
          alt={t("card.alt", { name: content.name, regime: content.regime })}
        />
      ) : (
        <div className="aspect-[1200/630] w-full rounded-xl bg-(--gray-100)" />
      )}
      {canSend && (
        <div className="flex flex-wrap justify-center gap-2">
          {canShare && <Button onClick={() => void share()}>{t("card.share")}</Button>}
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--surface) px-3.5 text-[0.85rem] font-bold text-(--gray-700) hover:bg-(--gray-100) disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent)"
            disabled={!picture}
            onClick={() => {
              if (!picture) return;
              downloadBlob(picture.blob, fileName);
              setStatus(t("card.downloaded"));
            }}
          >
            {t("card.download")}
          </button>
        </div>
      )}
      {status && (
        <p className="m-0 text-center text-[0.74rem] text-(--gray-600)" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
