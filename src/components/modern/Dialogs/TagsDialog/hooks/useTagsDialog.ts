/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
the European Commission - subsequent versions of the EUPL (the "Licence");
You may not use this work except in compliance with the Licence.
You may obtain a copy of the Licence at:

  https://joinup.ec.europa.eu/software/page/eupl

Unless required by applicable law or agreed to in writing, software
distributed under the Licence is distributed on an "AS IS" basis,
WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
See the Licence for the specific language governing permissions and
limitations under the Licence. */

import { useCallback, useEffect, useRef, useState } from "react";
import { useNotice } from "../../../Shared/Notice";
import { requireMutationData } from "../../../Shared/requireMutationResult";
import { getMutationErrorMessageId } from "../../utils/mutationErrorMessage";
import { useDelayedTagRemoval } from "./useDelayedTagRemoval";
import { useTagSuggestions } from "./useTagSuggestions";

export interface Tag {
  name: string;
  comment?: string;
  createdBy?: string;
  created?: string;
  idReference?: string;
}

interface UseTagsDialogProps {
  /** Whether the dialog is showing; a failure after it closed becomes a notice. */
  open: boolean;
  idReference?: string;
  addTag: (idReference: string, name: string, comment: string) => Promise<any>;
  getTags: (idReference: string) => Promise<any>;
  removeTag: (name: string, idReference: string) => Promise<any>;
  findTagByName: (name: string) => Promise<any>;
}

const TAG_CHANGE_FAILED_MESSAGE_ID = "tag_change_failed";

const requireTagAdded = requireMutationData(
  "createTag",
  new Error("Tag not added"),
);
const requireTagRemoved = requireMutationData(
  "removeTag",
  new Error("Tag not removed"),
  (value) => (value as { removed?: boolean } | null)?.removed === true,
);

const toTagFailureMessageId = (error: unknown): string =>
  getMutationErrorMessageId(error, TAG_CHANGE_FAILED_MESSAGE_ID);

export const useTagsDialog = ({
  open,
  idReference,
  addTag,
  getTags,
  removeTag,
  findTagByName,
}: UseTagsDialogProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const showNotice = useNotice();
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
  }, [open]);
  /* Why the last add or remove failed; shown in the dialog (WB8). */
  const [errorMessageId, setErrorMessageId] = useState<string | null>(null);
  const [tagName, setTagName] = useState("");
  const [comment, setComment] = useState("");
  const [searchText, setSearchText] = useState("");
  const { suggestions, isSearching, searchTags, clearSuggestions } =
    useTagSuggestions(findTagByName);

  const handleSearchTags = useCallback(
    (searchValue: string) => {
      setSearchText(searchValue);
      setTagName(searchValue);
      searchTags(searchValue);
    },
    [searchTags],
  );

  const handleChooseTag = useCallback(
    (tag: Tag) => {
      setTagName(tag.name);
      setSearchText(tag.name);
      if (tag.comment) {
        setComment(tag.comment);
      }
      clearSuggestions();
    },
    [clearSuggestions],
  );

  const handleAddTag = useCallback(async () => {
    if (!idReference || !tagName) return;

    setIsLoading(true);
    setErrorMessageId(null);
    try {
      requireTagAdded(await addTag(idReference, tagName, comment));
      await getTags(idReference);
      setTagName("");
      setComment("");
      setSearchText("");
      clearSuggestions();
    } catch (error) {
      setErrorMessageId(toTagFailureMessageId(error));
    } finally {
      setIsLoading(false);
    }
  }, [idReference, tagName, comment, addTag, getTags, clearSuggestions]);

  const removeTagNow = useCallback(
    async (name: string) => {
      if (!idReference) return;

      setIsLoading(true);
      setErrorMessageId(null);
      try {
        requireTagRemoved(await removeTag(name, idReference));
        await getTags(idReference);
      } catch (error) {
        /* A delayed removal can fail after the dialog has closed (F-59);
           then only a notice can say so. */
        if (openRef.current) {
          setErrorMessageId(toTagFailureMessageId(error));
        } else {
          showNotice({
            messageId: toTagFailureMessageId(error),
            severity: "error",
          });
        }
      } finally {
        setIsLoading(false);
      }
    },
    [idReference, removeTag, getTags, showNotice],
  );

  const {
    pendingName: pendingRemovalName,
    scheduleRemoval: handleDeleteTag,
    undoRemoval,
    flushRemoval,
  } = useDelayedTagRemoval(removeTagNow);

  return {
    isLoading,
    errorMessageId,
    tagName,
    comment,
    searchText,
    suggestions,
    isSearching,
    setComment,
    handleSearchTags,
    handleChooseTag,
    handleAddTag,
    handleDeleteTag,
    pendingRemovalName,
    undoRemoval,
    flushRemoval,
  };
};
