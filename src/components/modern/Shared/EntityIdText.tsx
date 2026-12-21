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

import { Box, SxProps, Theme, Typography } from "@mui/material";
import { CopyIdButton } from "./CopyIdButton";

/** NSR ids are codes, so they are set in one monospace font everywhere (C5). */
export const ENTITY_ID_FONT_FAMILY = "monospace";

interface EntityIdTextProps {
  id: string;
  /** Margins and the like for where the line sits. */
  sx?: SxProps<Theme>;
}

/** The id line under a title: the id in the id font, with a copy button. */
export const EntityIdText = ({ id, sx }: EntityIdTextProps) => (
  <Box
    sx={[
      { display: "flex", alignItems: "center", gap: 0.25, minWidth: 0 },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Typography
      variant="caption"
      noWrap
      sx={{ color: "text.secondary", fontFamily: ENTITY_ID_FONT_FAMILY }}
    >
      {id}
    </Typography>
    <CopyIdButton idToCopy={id} size="small" />
  </Box>
);
