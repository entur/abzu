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

import { Autocomplete, Box, Button, TextField, useTheme } from "@mui/material";
import React from "react";
import { useIntl } from "react-intl";
import TopographicalFilter from "../../../MainPage/TopographicalFilter";
import { ModalityFilter } from "../../Shared";
import { FilterSectionProps } from "../types";
import { PanelHeader } from "../../Shared/PanelHeader";

// The header search panel sits at zIndex.modal + 5; the topography
// suggestions must open above it (F-115), like the search results do.
const SUGGESTIONS_Z_INDEX_OFFSET = 10;

export const FilterSection: React.FC<FilterSectionProps> = ({
  showMoreFilterOptions,
  stopTypeFilter,
  topographicalPlacesDataSource,
  topographicPlaceFilterValue,
  topoiChips,
  onToggleFilter,
  onApplyModalityFilters,
  onTopographicalPlaceInput,
  onAddChip,
  onDeleteChip,
}) => {
  const theme = useTheme();
  const { formatMessage, locale } = useIntl();

  return (
    <Box sx={{ p: 2 }}>
      {showMoreFilterOptions ? (
        <Box>
          <PanelHeader
            title={formatMessage({ id: "filters" })}
            onClose={() => onToggleFilter(false)}
            closeLabel={formatMessage({ id: "close_filters" })}
            sx={{
              mb: 2,
              pb: 1,
              borderBottom: 1,
              borderColor: "divider",
            }}
          />

          <Box
            sx={{
              "& > div": {
                display: "flex",
                padding: 1,
                // Always wrap: a sideways-scrolling row hid the last
                // modes in the panel (F-54).
                justifyContent: "flex-start",
                flexWrap: "wrap",
                gap: 0.5,
              },
            }}
          >
            <ModalityFilter
              locale={locale}
              stopTypeFilter={stopTypeFilter}
              handleApplyFilters={onApplyModalityFilters}
            />
          </Box>

          <Autocomplete
            freeSolo
            getOptionLabel={(option) =>
              typeof option === "string" ? option : option.text
            }
            options={topographicalPlacesDataSource}
            onInputChange={onTopographicalPlaceInput}
            inputValue={topographicPlaceFilterValue}
            onChange={(event, value) => onAddChip(event, value as any)}
            noOptionsText={formatMessage({ id: "no_results_found" })}
            slotProps={{
              popper: {
                sx: {
                  zIndex: theme.zIndex.modal + SUGGESTIONS_Z_INDEX_OFFSET,
                },
              },
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                variant="outlined"
                label={formatMessage({ id: "filter_by_topography" })}
                size="small"
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: 2,
                  },
                }}
              />
            )}
            renderOption={(props, option) => (
              <li {...props} key={option.id}>
                {option.value}
              </li>
            )}
          />

          <TopographicalFilter
            topoiChips={topoiChips}
            handleDeleteChip={onDeleteChip}
          />
        </Box>
      ) : (
        <Box>
          <Box
            sx={{
              "& > div": {
                display: "flex",
                padding: 1,
                // Always wrap: a sideways-scrolling row hid the last
                // modes in the panel (F-54).
                justifyContent: "flex-start",
                flexWrap: "wrap",
                gap: 0.5,
              },
            }}
          >
            <ModalityFilter
              locale={locale}
              stopTypeFilter={stopTypeFilter}
              handleApplyFilters={onApplyModalityFilters}
            />
          </Box>
          <Box sx={{ display: "flex", justifyContent: "center", pt: 1 }}>
            <Button
              onClick={() => onToggleFilter(true)}
              size="small"
              sx={{
                textTransform: "none",
                fontWeight: 500,
                color: theme.palette.text.secondary,
              }}
            >
              {formatMessage({ id: "filters_more" })}
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};
