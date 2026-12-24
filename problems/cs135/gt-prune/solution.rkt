(define-struct region (name pop subs))
;; A Region is a (make-region Str Nat (listof Region))
;; pop: the people who live in this region but in none of its subs

;; (total r) produces the total population of r.
;; total: Region -> Nat
(define (total r)
  (+ (region-pop r) (totals (region-subs r))))

;; (totals lor) produces the sum of the total populations of lor.
;; totals: (listof Region) -> Nat
(define (totals lor)
  (cond [(empty? lor) 0]
        [else (+ (total (first lor)) (totals (rest lor)))]))

;; drop-small: Region Nat -> Region
(define (drop-small r limit)
  (make-region (region-name r) (region-pop r) (keep-big (region-subs r) limit)))

;; (keep-big lor limit) produces the regions of lor whose total is at least limit, each
;;   with its own small sub-regions dropped.
;; keep-big: (listof Region) Nat -> (listof Region)
(define (keep-big lor limit)
  (cond [(empty? lor) empty]
        [(< (total (first lor)) limit) (keep-big (rest lor) limit)]
        [else (cons (drop-small (first lor) limit) (keep-big (rest lor) limit))]))

(check-expect (drop-small (make-region "Solo" 2 empty) 10) (make-region "Solo" 2 empty))
(check-expect (drop-small (make-region "Lakeland" 5
                            (list (make-region "North" 1 (list (make-region "Pine" 40 empty)))
                                  (make-region "South" 8 (list (make-region "Elm" 3 empty)))))
                          10)
              (make-region "Lakeland" 5
                (list (make-region "North" 1 (list (make-region "Pine" 40 empty)))
                      (make-region "South" 8 empty))))
