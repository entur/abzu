/*
 *  Licensed under the EUPL, Version 1.2 or – as soon they will be approved by
 * the European Commission - subsequent versions of the EUPL (the "Licence");
 * You may not use this work except in compliance with the Licence.
 * You may obtain a copy of the Licence at:
 *
 *   https://joinup.ec.europa.eu/software/page/eupl
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the Licence is distributed on an "AS IS" basis,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the Licence for the specific language governing permissions and
 * limitations under the Licence. */

import { Box, Typography } from "@mui/material";
import React from "react";
import { CopyIdButton } from "../CopyIdButton";
import { UnsavedDot } from "../ElementStatus";
import { entityTitleFontSize, shouldTitleEllipsise } from "./entityTitleSize";

const TITLE_LINE_HEIGHT = 1.2;

interface EntityHeaderTitleProps {
  title: string;
  /** Already gated by the element-status setting. */
  showUnsavedDot: boolean;
  /** The place the entity lies in; rendered as a caption line. */
  placeLine?: React.ReactNode;
  id?: string;
}

/** Name, place and id of the entity, stacked; the name scales with its length. */
export const EntityHeaderTitle = ({
  title,
  showUnsavedDot,
  placeLine,
  id,
}: EntityHeaderTitleProps) => {
  const titleLength = title.length;

  return (
    <Box sx={{ flex: 1, minWidth: 0 }}>
      {/* The dot is a sibling, not a child: an inline-flex wrapper inside the
          Typography would defeat the noWrap ellipsis on long names. */}
      <Box
        sx={{ display: "flex", alignItems: "center", gap: 0.5, minWidth: 0 }}
      >
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 600,
            fontSize: entityTitleFontSize(titleLength),
            lineHeight: TITLE_LINE_HEIGHT,
            minWidth: 0,
          }}
          noWrap={shouldTitleEllipsise(titleLength)}
        >
          {title}
        </Typography>
        {showUnsavedDot && <UnsavedDot />}
      </Box>
      {placeLine && (
        <Typography
          variant="caption"
          noWrap
          sx={{ color: "text.secondary", display: "block" }}
        >
          {placeLine}
        </Typography>
      )}
      {id && (
        <Box
          sx={{ display: "flex", alignItems: "center", gap: 0.25, mt: -0.25 }}
        >
          <Typography variant="caption" noWrap sx={{ color: "text.secondary" }}>
            {id}
          </Typography>
          <CopyIdButton idToCopy={id} size="small" />
        </Box>
      )}
    </Box>
  );
};
