"use client";

import { getGroupDetails } from "../../../utils/getGroupDetails";
import type { ChatGroupDetailsProps } from "../ChatGroupDetails.types";

type UseChatGroupDetailsParams = Pick<ChatGroupDetailsProps, "labels" | "contact">;

export function useChatGroupDetails({ labels, contact }: UseChatGroupDetailsParams) {
  const text = labels.groupDetails;
  const details = getGroupDetails(contact);
  const members = details.members.map((member) => ({
    name: member.you ? `${member.name} ${text.you}` : member.name,
    avatarName: member.name,
    role: member.role === "owner" ? text.owner : text.member,
  }));

  return {
    title: text.title,
    closeLabel: text.close,
    contextLabel: text.context,
    context: details.context,
    peopleLabel: text.people.replace("{count}", String(members.length)),
    initial: contact.name.trim().charAt(0).toUpperCase(),
    members,
  };
}
