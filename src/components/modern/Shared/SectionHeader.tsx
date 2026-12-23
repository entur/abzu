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

import { Box, Chip, Typography } from "@mui/material";
import React from "react";

/** The look every list section header shares (C5). */
export const sectionHeaderSx = {
  display: "flex",
  alignItems: "center",
  gap: 1,
  px: 2,
  py: 1.5,
  bgcolor: "background.default",
} as const;

interface SectionHeaderProps {
  icon: React.ReactNode;
  title: string;
  count: number;
}

/**
 * A list section header that doesn't collapse, e.g. a quay's boarding
 * positions: `[icon] Title (n)`, the same look as `CollapsibleSectionHeader`.
 */
export const SectionHeader = ({ icon, title, count }: SectionHeaderProps) => (
  <Box sx={sectionHeaderSx}>
    {icon}
    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
      {title}
    </Typography>
    <Chip label={count} size="small" />
  </Box>
);
