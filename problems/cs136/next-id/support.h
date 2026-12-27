#pragma once

// The largest id next_id hands out before starting again at 1.
#define ID_LIMIT 1000

// Returns the next id: 1, 2, ..., ID_LIMIT, then 1 again.
int next_id(void);

// Makes the next call to next_id return 1.
void reset_ids(void);
