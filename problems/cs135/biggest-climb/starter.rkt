;; (best-gain alts) produces the largest rise from an altitude to any later altitude, or 0 if
;; the trail never climbs.
;; best-gain: (listof Num) -> Num
(define (best-gain alts)
  0)

(check-expect (best-gain empty) 0)
