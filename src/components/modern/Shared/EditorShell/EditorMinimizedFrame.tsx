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

import { Box, Slide, useMediaQuery, useTheme } from "@mui/material";
import React from "react";
import { appChromeTop } from "../../Header/headerMetrics";
import { useDrawerWidth } from "../hooks/useDrawerWidth";

interface EditorMinimizedFrameProps {
  /** True while the drawer is collapsed and there is something to show. */
  isVisible: boolean;
  /** The minimized bar itself. */
  children: React.ReactNode;
}

/**
 * Where the minimized bar sits: slid up from the bottom on a phone, and fixed
 * under the app chrome, drawer-wide, on a desktop.
 */
export const EditorMinimizedFrame = ({
  isVisible,
  children,
}: EditorMinimizedFrameProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const drawerWidth = useDrawerWidth();

  if (!isVisible) return null;

  if (isMobile) {
    return (
      <Slide direction="up" in mountOnEnter unmountOnExit>
        <Box>{children}</Box>
      </Slide>
    );
  }

  return (
    <Box
      sx={{
        position: "fixed",
        left: 0,
        top: appChromeTop,
        width: drawerWidth,
        zIndex: theme.zIndex.drawer,
      }}
    >
      {children}
    </Box>
  );
};
