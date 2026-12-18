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

import CloseIcon from "@mui/icons-material/Close";
import {
  Box,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import { DialogErrorAlert } from "./DialogErrorAlert";
import { useLoadVersion } from "./hooks/useLoadVersion";

interface Version {
  version?: number | string;
  name?: string;
  fromDate?: string;
  toDate?: string;
  changedBy?: string;
  versionComment?: string;
}

interface VersionsDialogProps {
  open: boolean;
  versions: Version[];
  handleClose: () => void;
  loading?: boolean;
  stopPlaceId: string;
  currentVersion?: number | string;
}

/**
 * Dialog showing the version history of a stop place.
 * Clicking a row loads that specific version.
 */
export const VersionsDialog: React.FC<VersionsDialogProps> = ({
  open,
  versions,
  handleClose,
  loading = false,
  stopPlaceId,
  currentVersion,
}) => {
  const { formatMessage } = useIntl();
  const { isLoading, errorMessageId, loadVersion } = useLoadVersion(
    stopPlaceId,
    open,
    handleClose,
  );

  const handleVersionClick = (version: number | string) => {
    if (isLoading) return;
    loadVersion(version);
  };

  const sorted = versions
    .filter(
      (v, i, arr) =>
        arr.findIndex((x) => String(x.version) === String(v.version)) === i,
    )
    .sort((a, b) => Number(b.version ?? 0) - Number(a.version ?? 0));

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ display: "flex", alignItems: "center", pr: 1 }}>
        <Typography variant="h6" component="span" sx={{ flex: 1 }}>
          {formatMessage({ id: "versions" })}
        </Typography>
        <IconButton
          aria-label={formatMessage({ id: "close" })}
          onClick={handleClose}
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 0 }}>
        {errorMessageId && (
          <Box sx={{ px: 2, pb: 1.5 }}>
            <DialogErrorAlert messageId={errorMessageId} />
          </Box>
        )}
        {loading || isLoading ? (
          <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
            <CircularProgress size={32} />
          </Box>
        ) : sorted.length === 0 ? (
          <Typography sx={{ p: 3, color: "text.secondary" }}>
            {formatMessage({ id: "no_versions_found" })}
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatMessage({ id: "version" })}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatMessage({ id: "valid_from" })}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatMessage({ id: "expires" })}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatMessage({ id: "changed_by" })}
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {formatMessage({ id: "comment" })}
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sorted.map((v, i) => {
                const isCurrent =
                  currentVersion !== undefined &&
                  String(v.version) === String(currentVersion);
                return (
                  <Tooltip
                    key={i}
                    title={formatMessage({ id: "load_version" })}
                    placement="left"
                  >
                    <TableRow
                      hover
                      onClick={() =>
                        v.version !== undefined && handleVersionClick(v.version)
                      }
                      sx={{
                        cursor: "pointer",
                        ...(isCurrent && {
                          bgcolor: "primary.main",
                          "& .MuiTableCell-root": {
                            color: "primary.contrastText",
                            fontWeight: 600,
                          },
                          "&:hover": { bgcolor: "primary.dark" },
                        }),
                      }}
                    >
                      <TableCell>{v.version ?? "—"}</TableCell>
                      <TableCell>{v.fromDate ?? "—"}</TableCell>
                      <TableCell>{v.toDate ?? "—"}</TableCell>
                      <TableCell>{v.changedBy ?? "—"}</TableCell>
                      <TableCell>{v.versionComment ?? "—"}</TableCell>
                    </TableRow>
                  </Tooltip>
                );
              })}
            </TableBody>
          </Table>
        )}
      </DialogContent>
    </Dialog>
  );
};
