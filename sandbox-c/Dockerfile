# Sandbox image for C and C++: gcc, g++ and the trusted supervisor. One throwaway container is
# started from this image for every C or C++ submission, with the same locked-down settings as
# the Racket sandbox plus one small exec-allowed tmpfs, /build (packages/runner, c-container-spec).
FROM debian:trixie-slim

# The toolchain (gcc/g++ 14 with AddressSanitizer, LeakSanitizer and UBSan runtimes) and Python
# for the supervisor. Full python3, not python3-minimal: the supervisor needs ctypes for prctl.
RUN apt-get update \
 && apt-get install -y --no-install-recommends gcc g++ libc6-dev binutils python3 \
 && rm -rf /var/lib/apt/lists/*

COPY supervisor/ /opt/supervisor/
# Every name libc and libm export: a submission may not define one (it would replace the real
# function, e.g. free, out of the sanitizers' sight). See forbidden_definition().
RUN nm -D --defined-only /lib/x86_64-linux-gnu/libc.so.6 /lib/x86_64-linux-gnu/libm.so.6 \
  | awk 'NF == 3 { sub(/@.*/, "", $3); print $3 }' | sort -u > /opt/supervisor/libc-symbols.txt \
 && test "$(wc -l < /opt/supervisor/libc-symbols.txt)" -gt 1000
COPY pch/watcode.h /opt/pch/checked/watcode.h
COPY pch/watcode.h /opt/pch/fast/watcode.h

# Fail the build if the supervisor's own logic is wrong.
RUN cd /opt/supervisor && python3 -m unittest -v test_supervisor 2>&1 | tail -3 \
 && python3 -m unittest test_supervisor

# Precompile the common C++ headers once per profile, with exactly the flags the supervisor uses
# (it builds the command from the same function, so they can't drift apart).
RUN cd /opt/supervisor && python3 -c "\
import subprocess; from supervisor import compiler_command, PRECOMPILED;\
[subprocess.run(compiler_command('cpp', p, precompiled=False) + ['-x', 'c++-header', PRECOMPILED[p], '-o', PRECOMPILED[p] + '.gch'], check=True) for p in PRECOMPILED]" \
 && chmod -R a+rX /opt/pch /opt/supervisor

# An unprivileged user with no home directory and no login shell. The root filesystem is
# read-only at run time; only /tmp (noexec) and /build (exec, for compiled programs) are writable.
RUN useradd --uid 10001 --no-create-home --shell /usr/sbin/nologin sandbox
USER 10001:10001
ENV HOME=/tmp

COPY --chmod=755 selfcheck.sh /opt/selfcheck.sh
RUN /opt/selfcheck.sh

WORKDIR /build
ENTRYPOINT ["python3", "/opt/supervisor/supervisor.py"]
