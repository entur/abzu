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

import { Divider, Paper, useTheme } from "@mui/material";
import React from "react";
import { MinimizedBarProps } from "./types";

/**
 * The collapsed editor: the editor's own header, then the same tab strip and
 * action bar as the expanded panel. Collapsing must not hide which tab has
 * unsaved edits, nor the means to save them.
 */
export const MinimizedBar: React.FC<MinimizedBarProps> = ({
  header,
  tabStrip,
  actionBar,
  isMobile,
}) => {
  const theme = useTheme();
  const { divider } = theme.palette;

  return (
    <Paper
      elevation={isMobile ? 8 : 0}
      sx={{
        ...(isMobile
          ? {
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: theme.zIndex.drawer - 1,
              borderTop: `1px solid ${divider}`,
            }
          : {
              borderBottom: `1px solid ${divider}`,
              borderRight: `1px solid ${divider}`,
            }),
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
      }}
    >
      {header}
      <Divider />
      {tabStrip}
      {tabStrip && actionBar && <Divider />}
      {actionBar}
    </Paper>
  );
};
