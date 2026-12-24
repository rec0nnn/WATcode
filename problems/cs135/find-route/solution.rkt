;; A Graph is a (listof (list Sym (listof Sym)))
;; Each entry is a node followed by the list of nodes it has an edge to.

;; (neighbours v g) produces the nodes v has an edge to.
;; neighbours: Sym Graph -> (listof Sym)
(define (neighbours v g)
  (cond [(empty? g) empty]
        [(symbol=? v (first (first g))) (second (first g))]
        [else (neighbours v (rest g))]))

;; (route-from v end g visited) produces a route from v to end that avoids the nodes in
;;   visited, or false.
;; route-from: Sym Sym Graph (listof Sym) -> (anyof (listof Sym) false)
(define (route-from v end g visited)
  (cond [(symbol=? v end) (list v)]
        [else (extend v (route-any (neighbours v g) end g (cons v visited)))]))

;; (route-any vs end g visited) produces the route from the first node of vs that has one.
;; route-any: (listof Sym) Sym Graph (listof Sym) -> (anyof (listof Sym) false)
(define (route-any vs end g visited)
  (cond [(empty? vs) false]
        [(member? (first vs) visited) (route-any (rest vs) end g visited)]
        [else (local [(define r (route-from (first vs) end g visited))]
                (cond [(false? r) (route-any (rest vs) end g visited)]
                      [else r]))]))

;; (extend v r) puts v in front of the route r, unless there is no route.
;; extend: Sym (anyof (listof Sym) false) -> (anyof (listof Sym) false)
(define (extend v r)
  (cond [(false? r) false]
        [else (cons v r)]))

;; find-route: Sym Sym Graph -> (anyof (listof Sym) false)
(define (find-route start end g)
  (route-from start end g empty))

(check-expect (find-route 'A 'B (list (list 'A empty) (list 'B empty))) false)
(check-expect (find-route 'A 'D (list (list 'A (list 'B 'C)) (list 'B (list 'A 'E))
                                      (list 'C (list 'D)) (list 'D empty) (list 'E (list 'B))))
              (list 'A 'C 'D))
