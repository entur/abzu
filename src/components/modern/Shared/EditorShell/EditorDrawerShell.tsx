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

import { Box, Divider, Drawer, useMediaQuery, useTheme } from "@mui/material";
import React from "react";
import { appChromeTop, belowAppChromeHeight } from "../../Header/headerMetrics";
import { useDrawerWidth } from "../hooks/useDrawerWidth";
import { DRAWER_SLIDE_TRANSITION, drawerTransform } from "./editorShellMetrics";

interface EditorDrawerShellProps {
  isOpen: boolean;
  /** The entity header; a divider follows it. */
  header?: React.ReactNode;
  /** Only for editors with more than one tab: a lone tab is no choice. */
  tabStrip?: React.ReactNode;
  /** The action bar draws its own divider, so an empty bar leaves no line. */
  actionBar?: React.ReactNode;
  /** The scrolling content between the header and the action bar. */
  children: React.ReactNode;
}

/**
 * The expanded panel of every editor — stop place, multimodal stop place and
 * group: header, optional tab strip, scrolling content and action bar, in a
 * persistent left drawer that slides behind the minimized bar when collapsed.
 */
export const EditorDrawerShell = ({
  isOpen,
  header,
  tabStrip,
  actionBar,
  children,
}: EditorDrawerShellProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const drawerWidth = useDrawerWidth();
  const hasChrome = Boolean(header || tabStrip);

  return (
    <Drawer
      variant="persistent"
      anchor="left"
      open={isOpen}
      transitionDuration={0}
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          top: appChromeTop,
          height: belowAppChromeHeight,
          transform: drawerTransform(isOpen, isMobile),
          transition: DRAWER_SLIDE_TRANSITION,
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          bgcolor: "background.paper",
        }}
      >
        {header}
        {tabStrip && (
          <>
            <Divider />
            <Box sx={{ flexShrink: 0, bgcolor: "background.default" }}>
              {tabStrip}
            </Box>
          </>
        )}
        {hasChrome && <Divider />}
        <Box
          sx={{ flex: 1, minHeight: 0, overflowY: "auto", overflowX: "hidden" }}
        >
          {children}
        </Box>
        {actionBar}
      </Box>
    </Drawer>
  );
};
