# Facts and sources

Every command, one-liner, common form and Express clue the game shows, with where it was checked. Checked 2026-12-16.

**How it was checked**
- `man CMD`, `CMD --help` or `help CMD`: the local man page or help text (Fedora, man-db), read by `tools/facts-check.mjs`. It confirms that every flag and subcommand in each common form appears in that text; the one-liner was read against the page's NAME / DESCRIPTION section.
- A URL: the official docs page (docs.redhat.com, upstream project docs, or upstream man pages) for commands with no local man page, and for claims about RHEL versions.
- Where one-liners or clues name a RHEL version or a product, the page that says so is listed in "Version and product claims" below.

**Simplifications (on purpose)**
- One-liners say what a command is mostly used for, not everything it can do.
- Common forms show placeholders in capitals (`IMAGE`, `FILE`); the game accepts any value there. It checks only the subcommand and flags, not whether the values would work on a real system.
- `kill PID` is shown without a signal: the default (TERM) is the polite one. `exit 0` follows bash `help exit` (`exit [n]`: n is the exit status; 0 means success).
- `ausearch -m AVC`: the message type is shown in capitals as the audit docs write it.
- Points (50 / 100 / 150) are a game choice, not a claim about the tools.

## Version and product claims

| Claim in the game | Source |
| --- | --- |
| crun is Podman's default runtime on RHEL 9 and 10; runc was the RHEL 8 default, deprecated in RHEL 9 and removed in RHEL 10 | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/considerations_in_adopting_rhel_9/assembly_containers_considerations-in-adopting-rhel-9 · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/considerations_in_adopting_rhel_10/containers |
| skopeo copies and inspects images without pulling them into local storage | https://github.com/containers/skopeo/blob/main/docs/skopeo.1.md |
| rpm-ostree manages image-based systems such as RHEL for Edge; bootc does the job for image mode (the two are not exclusive; rpm-ostree is still maintained) | https://bootc.dev/bootc/bootc-relationships.7.html · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/composing_installing_and_managing_rhel_for_edge_images/migrating-from-rpm-ostree-based-deployed-systems-to-bootc-based-systems |
| odo was deprecated on 23 October 2025, end of life 31 March 2026 | https://developers.redhat.com/articles/2025/10/23/odo-cli-deprecated-what-developers-need-know |
| insights-client sends data to Red Hat Lightspeed (formerly Insights) | https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html-single/client_configuration_guide_for_red_hat_lightspeed/index |
| On RHEL, podman stands in for docker (podman-docker) | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/building_running_and_managing_containers/assembly_starting-with-containers_building-running-and-managing-containers |
| leapp upgrades RHEL in place to the next major version (`leapp preupgrade`, `leapp upgrade`) | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/upgrading_from_rhel_9_to_rhel_10/index |
| htop comes from EPEL on RHEL | https://packages.fedoraproject.org/pkgs/htop/htop/ (EPEL 8, 9 and 10 builds) |
| screen was deprecated in RHEL 7.6 and is not in RHEL 8 or later (EPEL has it); RHEL ships tmux | https://access.redhat.com/solutions/4136481 · https://access.redhat.com/errata/RHBA-2026:97511 (a RHEL 9 tmux update) |

## Commands

| Command | Line | One-liner | Common forms | Source |
| --- | --- | --- | --- | --- |
| `ls` | Linux | lists the files in a folder | `ls -l`<br>`ls -a`<br>`ls -la` | `man ls` |
| `cd` | Linux | changes the current folder | `cd DIR` | `help cd (bash)` |
| `pwd` | Linux | prints the folder you are in | `pwd` | `man pwd` |
| `cp` | Linux | copies files and folders | `cp -r SRC DEST` | `man cp` |
| `mv` | Linux | moves or renames files | `mv OLD NEW` | `man mv` |
| `rm` | Linux | removes files | `rm FILE` | `man rm` |
| `mkdir` | Linux | makes a new folder | `mkdir -p DIR` | `man mkdir` |
| `rmdir` | Linux | removes an empty folder | `rmdir DIR` | `man rmdir` |
| `touch` | Linux | creates an empty file or updates its time stamp | `touch FILE` | `man touch` |
| `cat` | Linux | prints the contents of files | `cat FILE` | `man cat` |
| `less` | Linux | pages through a file one screen at a time | `less FILE` | `man less` |
| `more` | Linux | pages through a file, the older way | `more FILE` | `man more` |
| `head` | Linux | shows the first lines of a file | `head -n N FILE` | `man head` |
| `tail` | Linux | shows the last lines of a file, or follows it with -f | `tail -f FILE`<br>`tail -n N FILE` | `man tail` |
| `grep` | Linux | searches text for a pattern | `grep -i PATTERN FILE`<br>`grep -r PATTERN DIR` | `man grep` |
| `find` | Linux | finds files by name, size, age and more | `find DIR -name PATTERN` | `man find` |
| `locate` | Linux | finds files fast using a prebuilt index | `locate NAME` | `man locate` |
| `which` | Linux | shows which program runs for a command | `which CMD` | `man which` |
| `whereis` | Linux | finds a command’s binary, source and man page | `whereis CMD` | `man whereis` |
| `file` | Linux | tells you what kind of file something is | `file FILE` | `man file` |
| `stat` | Linux | shows a file’s size, owner, permissions and times | `stat FILE` | `man stat` |
| `wc` | Linux | counts lines, words and bytes | `wc -l FILE` | `man wc` |
| `sort` | Linux | sorts lines of text | `sort -n FILE` | `man sort` |
| `uniq` | Linux | drops repeated adjacent lines | `uniq -c` | `man uniq` |
| `cut` | Linux | cuts columns out of each line | `cut -d DELIM -f N FILE` | `man cut` |
| `tr` | Linux | translates or deletes characters | `tr SET1 SET2` | `man tr` |
| `sed` | Linux | edits text in a stream, like find and replace | `sed 's/OLD/NEW/g' FILE`<br>`sed -i SCRIPT FILE` | `man sed` |
| `awk` | Linux | processes text by columns and patterns | `awk '{print $1}' FILE` | `man awk` |
| `diff` | Linux | shows the differences between files | `diff -u OLD NEW` | `man diff` |
| `tee` | Linux | writes output to a file and the screen at once | `tee -a FILE` | `man tee` |
| `xargs` | Linux | builds commands from input lines | `xargs CMD` | `man xargs` |
| `echo` | Linux | prints text | `echo TEXT` | `man echo` |
| `printf` | Linux | prints formatted text | `printf FORMAT ARGS` | `man printf` |
| `man` | Linux | opens the manual page for a command | `man CMD` | `man man` |
| `info` | Linux | opens the longer GNU info manual | `info CMD` | `man info` |
| `history` | Linux | lists the commands you ran before | `history` | `help history (bash)` |
| `alias` | Linux | makes a short name for a longer command | `alias NAME='COMMAND'` | `help alias (bash)` |
| `clear` | Linux | clears the terminal screen | `clear` | `man clear` |
| `chmod` | Linux | changes file permissions | `chmod +x\|u+x\|a+x\|755 FILE` | `man chmod` |
| `chown` | Linux | changes who owns a file | `chown -R USER:GROUP DIR` | `man chown` |
| `chgrp` | Linux | changes a file’s group | `chgrp GROUP FILE` | `man chgrp` |
| `umask` | Linux | sets the default permissions for new files | `umask` | `help umask (bash)` |
| `ln` | Linux | makes links to files | `ln -s TARGET LINK` | `man ln` |
| `tar` | Linux | packs and unpacks archives | `tar -xzf FILE.tar.gz`<br>`tar -xf FILE.tar`<br>`tar -czf ARCHIVE.tar.gz DIR`<br>`tar -cf ARCHIVE.tar DIR`<br>`tar -tf FILE.tar` | `man tar` |
| `gzip` | Linux | compresses files | `gzip FILE` | `man gzip` |
| `gunzip` | Linux | uncompresses .gz files | `gunzip FILE.gz` | `man gunzip` |
| `zip` | Linux | packs files into a .zip archive | `zip -r ARCHIVE.zip DIR` | `man zip` |
| `unzip` | Linux | unpacks a .zip archive | `unzip ARCHIVE.zip` | `man unzip` |
| `xz` | Linux | compresses files with high compression | `xz -d FILE.xz` | `man xz` |
| `du` | Linux | shows how much disk space files use | `du -sh DIR` | `man du` |
| `df` | Linux | shows free space on each file system | `df -h` | `man df` |
| `free` | Linux | shows memory and swap use | `free -h` | `man free` |
| `top` | Linux | shows running processes live | `top` | `man top` |
| `htop` | Linux | a friendlier live process viewer (from EPEL on RHEL) | `htop` | `man htop` |
| `ps` | Linux | lists running processes | `ps aux`<br>`ps -ef` | `man ps` |
| `kill` | Linux | sends a signal to a process, usually to stop it | `kill PID` | `man kill` |
| `killall` | Linux | stops processes by name | `killall NAME` | `man killall` |
| `pkill` | Linux | signals processes that match a pattern | `pkill -f PATTERN` | `man pkill` |
| `pgrep` | Linux | finds process IDs by name | `pgrep -l NAME` | `man pgrep` |
| `nice` | Linux | starts a program at a lower or higher priority | `nice -n N CMD` | `man nice` |
| `renice` | Linux | changes the priority of a running process | `renice -n N -p PID` | `man renice` |
| `uptime` | Linux | shows how long the system has been up, and its load | `uptime` | `man uptime` |
| `uname` | Linux | prints kernel and system details | `uname -r`<br>`uname -a` | `man uname` |
| `hostname` | Linux | shows the machine’s host name | `hostname` | `man hostname` |
| `hostnamectl` | Linux | shows or sets the host name and OS details | `hostnamectl set-hostname\|hostname NAME`<br>`hostnamectl status` | `man hostnamectl` |
| `whoami` | Linux | prints your user name | `whoami` | `man whoami` |
| `id` | Linux | shows your user and group IDs | `id USER` | `man id` |
| `who` | Linux | shows who is logged in | `who` | `man who` |
| `w` | Linux | shows who is logged in and what they are doing | `w USER` | `man w` |
| `last` | Linux | lists recent logins | `last reboot` | `man last` |
| `su` | Linux | switches to another user | `su - USER` | `man su` |
| `sudo` | Linux | runs a command as another user, usually root | `sudo CMD` | `man sudo` |
| `useradd` | Linux | creates a user account | `useradd -m USER` | `man useradd` |
| `usermod` | Linux | changes a user account | `usermod -aG GROUP USER` | `man usermod` |
| `userdel` | Linux | deletes a user account | `userdel -r USER` | `man userdel` |
| `groupadd` | Linux | creates a group | `groupadd GROUP` | `man groupadd` |
| `passwd` | Linux | changes a password | `passwd USER` | `man passwd` |
| `chage` | Linux | sets password ageing rules | `chage -l USER` | `man chage` |
| `ssh` | Linux | logs in to another machine securely | `ssh USER@HOST` | `man ssh` |
| `scp` | Linux | copies files over SSH | `scp FILE USER@HOST:PATH` | `man scp` |
| `sftp` | Linux | transfers files over SSH, interactively | `sftp USER@HOST` | `man sftp` |
| `rsync` | Linux | syncs files efficiently, locally or over SSH | `rsync -av SRC DEST` | `man rsync` |
| `curl` | Linux | transfers data to or from a URL | `curl -O URL`<br>`curl -L URL` | `man curl` |
| `wget` | Linux | downloads files from the web | `wget URL` | `man wget` |
| `ping` | Linux | checks if another host answers | `ping -c N HOST` | `man ping` |
| `ip` | Linux | shows and sets addresses, links and routes | `ip addr\|a\|address`<br>`ip route\|r`<br>`ip link` | `man ip` |
| `ss` | Linux | lists network sockets and listening ports | `ss -tlnp`<br>`ss -tl` | `man ss` |
| `nmcli` | Linux | configures network connections (NetworkManager) | `nmcli connection\|con\|c show`<br>`nmcli device\|dev\|d status` | `man nmcli` |
| `nmtui` | Linux | a text menu for NetworkManager | `nmtui` | https://networkmanager.dev/docs/api/latest/nmtui.html |
| `dig` | Linux | looks up DNS records | `dig NAME`<br>`dig +short NAME` | `man dig` |
| `nslookup` | Linux | queries DNS, the classic way | `nslookup NAME` | `man nslookup` |
| `host` | Linux | a quick DNS lookup | `host NAME` | `man host` |
| `tracepath` | Linux | traces the network path to a host | `tracepath HOST` | `man tracepath` |
| `traceroute` | Linux | traces the route packets take to a host | `traceroute HOST` | `man traceroute` |
| `systemctl` | Linux | starts, stops and checks services (systemd) | `systemctl status UNIT`<br>`systemctl start\|stop\|restart\|reload\|enable\|disable\|is-active UNIT` | `man systemctl` |
| `journalctl` | Linux | reads the system log (systemd journal) | `journalctl -u UNIT`<br>`journalctl -f`<br>`journalctl -b` | `man journalctl` |
| `dnf` | Linux | installs and updates software packages | `dnf install PACKAGE`<br>`dnf update\|upgrade\|remove\|search\|info\|list\|history\|provides` | `man dnf` |
| `yum` | Linux | the older package tool; on RHEL it now runs dnf | `yum install PACKAGE`<br>`yum update\|remove\|search\|info\|list` | `man yum` |
| `rpm` | Linux | queries and installs RPM packages directly | `rpm -qa`<br>`rpm -qi PACKAGE`<br>`rpm -ql PACKAGE`<br>`rpm -qf FILE` | `man rpm` |
| `firewall-cmd` | Linux | changes firewall rules (firewalld) | `firewall-cmd --list-all`<br>`firewall-cmd --add-service=SERVICE`<br>`firewall-cmd --add-port=PORT/tcp`<br>`firewall-cmd --reload` | `man firewall-cmd` |
| `getenforce` | Linux | shows the SELinux mode | `getenforce` | `man getenforce` |
| `setenforce` | Linux | switches SELinux between enforcing and permissive | `setenforce 0\|1\|permissive\|enforcing` | `man setenforce` |
| `sestatus` | Linux | shows full SELinux status | `sestatus` | `man sestatus` |
| `semanage` | Linux | manages SELinux policy: ports, file labels, booleans | `semanage port -l`<br>`semanage port -a -t TYPE -p tcp PORT`<br>`semanage fcontext -a -t TYPE PATH`<br>`semanage boolean -l` | `man semanage` · `man semanage-port` (port -a, -t, -p tcp) |
| `restorecon` | Linux | resets SELinux labels on files | `restorecon -Rv PATH` | `man restorecon` |
| `chcon` | Linux | changes a file’s SELinux label for now | `chcon -t TYPE FILE` | `man chcon` |
| `setsebool` | Linux | turns SELinux booleans on or off | `setsebool -P BOOLEAN on\|off\|1\|0` | `man setsebool` |
| `getsebool` | Linux | shows SELinux booleans | `getsebool -a` | `man getsebool` |
| `mount` | Linux | attaches a file system | `mount DEVICE DIR`<br>`mount -a` | `man mount` |
| `umount` | Linux | detaches a file system | `umount DIR` | `man umount` |
| `lsblk` | Linux | lists disks and partitions | `lsblk -f` | `man lsblk` |
| `blkid` | Linux | shows file system types and UUIDs | `blkid DEVICE` | `man blkid` |
| `fdisk` | Linux | edits disk partitions | `fdisk -l` | `man fdisk` |
| `parted` | Linux | edits disk partitions, including GPT | `parted DEVICE print` | `man parted` |
| `mkfs` | Linux | creates a file system | `mkfs -t xfs\|ext4 DEVICE`<br>`mkfs.xfs DEVICE` | `man mkfs` |
| `fsck` | Linux | checks and repairs a file system | `fsck DEVICE` | `man fsck` |
| `pvcreate` | Linux | prepares a disk for LVM | `pvcreate DEVICE` | `man pvcreate` |
| `vgcreate` | Linux | creates an LVM volume group | `vgcreate VG DEVICE` | `man vgcreate` |
| `lvcreate` | Linux | creates an LVM logical volume | `lvcreate -L SIZE -n NAME VG` | `man lvcreate` |
| `lvextend` | Linux | grows an LVM logical volume | `lvextend -r -L +SIZE LV` | `man lvextend` |
| `xfs_growfs` | Linux | grows an XFS file system | `xfs_growfs MOUNTPOINT` | `man xfs_growfs` |
| `stratis` | Linux | manages Stratis storage pools | `stratis pool create POOL DEVICE`<br>`stratis pool list` | https://raw.githubusercontent.com/stratis-storage/stratis-cli/master/docs/stratis.txt |
| `timedatectl` | Linux | shows and sets the time, date and time zone | `timedatectl set-timezone ZONE`<br>`timedatectl set-ntp true`<br>`timedatectl status` | `man timedatectl` |
| `localectl` | Linux | sets the language and keyboard layout | `localectl set-locale LANG=LOCALE`<br>`localectl set-keymap MAP`<br>`localectl status` | `man localectl` |
| `chronyc` | Linux | checks and controls time sync (chrony) | `chronyc sources`<br>`chronyc tracking` | `man chronyc` |
| `crontab` | Linux | schedules repeating jobs | `crontab -e`<br>`crontab -l` | https://man7.org/linux/man-pages/man1/crontab.1.html |
| `at` | Linux | runs a job once at a set time | `at TIME` | https://man7.org/linux/man-pages/man1/at.1p.html |
| `date` | Linux | prints or sets the date and time | `date` | `man date` |
| `cal` | Linux | shows a calendar | `cal` | `man cal` |
| `dmesg` | Linux | shows kernel messages | `dmesg -T`<br>`dmesg -w` | `man dmesg` |
| `lscpu` | Linux | shows CPU details | `lscpu` | `man lscpu` |
| `lsof` | Linux | lists open files and the processes using them | `lsof -i :PORT` | `man lsof` |
| `vmstat` | Linux | reports memory, CPU and I/O stats | `vmstat DELAY` | `man vmstat` |
| `iostat` | Linux | reports disk I/O stats | `iostat -x` | https://man7.org/linux/man-pages/man1/iostat.1.html |
| `sar` | Linux | collects and reports system activity over time | `sar -u` | https://man7.org/linux/man-pages/man1/sar.1.html |
| `tuned-adm` | Linux | switches performance tuning profiles | `tuned-adm profile PROFILE`<br>`tuned-adm active\|list\|recommend` | `man tuned-adm` |
| `subscription-manager` | Linux | registers a RHEL system with Red Hat and enables repos | `subscription-manager register`<br>`subscription-manager status\|identity`<br>`subscription-manager repos --list-enabled\|--enable` | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/configuring_basic_system_settings/assembly_registering-the-system-and-managing-subscriptions_configuring-basic-system-settings · https://docs.redhat.com/en/documentation/red_hat_directory_server/12/html/installing_red_hat_directory_server/enabling-ds-repositories_installing-rhds |
| `insights-client` | Linux | sends system data to Red Hat Lightspeed (formerly Insights) | `insights-client --register`<br>`insights-client --status` | https://docs.redhat.com/en/documentation/red_hat_lightspeed/1-latest/html-single/client_configuration_guide_for_red_hat_lightspeed/index |
| `rpm-ostree` | Linux | manages rpm-ostree (image-based) systems such as RHEL for Edge; bootc does the job for image mode | `rpm-ostree status`<br>`rpm-ostree upgrade\|rollback` | https://bootc.dev/bootc/bootc-relationships.7.html · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/composing_installing_and_managing_rhel_for_edge_images/migrating-from-rpm-ostree-based-deployed-systems-to-bootc-based-systems |
| `bootc` | Linux | manages image mode for RHEL: the OS as a bootable container | `bootc status`<br>`bootc upgrade\|switch\|rollback` | https://bootc.dev/bootc/man/bootc.8.html · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/using_image_mode_for_rhel_to_build_deploy_and_manage_operating_systems/introducing-image-mode-for-rhel |
| `leapp` | Linux | upgrades RHEL in place to the next major version | `leapp preupgrade`<br>`leapp upgrade` | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html-single/upgrading_from_rhel_9_to_rhel_10/index |
| `sos` | Linux | collects a diagnostic report for support (sos report) | `sos report` | `man sos` |
| `kdumpctl` | Linux | controls kdump, which saves a crash dump of the kernel | `kdumpctl status` | https://www.mankier.com/8/kdumpctl · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/managing_monitoring_and_updating_the_kernel/configuring-kdump-on-the-command-line |
| `grubby` | Linux | changes boot entries and kernel arguments | `grubby --default-kernel`<br>`grubby --info=ALL`<br>`grubby --update-kernel=ALL --args=ARGS` | `man grubby` |
| `dracut` | Linux | builds the initramfs used at boot | `dracut -f` | `man dracut` |
| `modprobe` | Linux | loads or removes kernel modules | `modprobe MODULE`<br>`modprobe -r MODULE` | `man modprobe` |
| `lsmod` | Linux | lists loaded kernel modules | `lsmod` | `man lsmod` |
| `sysctl` | Linux | reads and sets kernel parameters | `sysctl -a`<br>`sysctl -w KEY=VALUE` | `man sysctl` |
| `nano` | Linux | a simple text editor | `nano FILE` | `man nano` |
| `vi` | Linux | the classic modal text editor | `vi FILE` | `man vi` |
| `vim` | Linux | vi improved: the modal text editor | `vim FILE` | `man vim` |
| `git` | Linux | tracks changes in code (version control) | `git status`<br>`git clone\|add\|commit\|log\|diff\|push\|pull\|switch\|checkout\|branch` | `man git` |
| `make` | Linux | builds software from a Makefile | `make` | `man make` |
| `gcc` | Linux | compiles C programs | `gcc -o PROGRAM FILE.c` | `man gcc` |
| `python3` | Linux | runs Python 3 | `python3 -m MODULE`<br>`python3 SCRIPT.py` | `man python3` |
| `export` | Linux | sets an environment variable for child programs | `export NAME=VALUE` | `help export (bash)` |
| `env` | Linux | shows the environment, or runs a command with changes | `env` | `man env` |
| `source` | Linux | runs a script in the current shell | `source FILE` | `help source (bash)` |
| `exit` | Linux | leaves the shell. exit 0 means success! | `exit 0` | `help exit (bash)` |
| `reboot` | Linux | restarts the machine | `reboot` | `man reboot` |
| `shutdown` | Linux | powers off or restarts, now or later | `shutdown -h\|-r\|-P now` | `man shutdown` |
| `watch` | Linux | reruns a command every few seconds | `watch -n N CMD` | `man watch` |
| `screen` | Linux | keeps sessions running after you disconnect (EPEL; RHEL uses tmux) | `screen -r` | `man screen` |
| `tmux` | Linux | splits and keeps terminal sessions | `tmux new\|attach\|a\|ls` | https://man7.org/linux/man-pages/man1/tmux.1.html |
| `base64` | Linux | encodes or decodes base64 | `base64 -d FILE` | `man base64` |
| `sha256sum` | Linux | checks a file’s SHA-256 hash | `sha256sum -c SUMSFILE` | `man sha256sum` |
| `ssh-keygen` | Linux | creates SSH key pairs | `ssh-keygen -t ed25519\|rsa\|ecdsa` | `man ssh-keygen` |
| `ssh-copy-id` | Linux | installs your SSH key on another machine | `ssh-copy-id USER@HOST` | `man ssh-copy-id` |
| `openssl` | Linux | works with TLS certificates and keys | `openssl x509 -in CERT -noout -text`<br>`openssl x509 -in CERT -text` | `man openssl` · `man openssl-x509` (-in, -noout, -text) · https://docs.openssl.org/master/man1/openssl-x509/ |
| `update-crypto-policies` | Linux | sets the system-wide crypto policy | `update-crypto-policies --show`<br>`update-crypto-policies --set POLICY` | `man update-crypto-policies` |
| `aide` | Linux | checks files for unexpected changes | `aide --check`<br>`aide --init` | https://raw.githubusercontent.com/aide/aide/master/doc/aide.1 |
| `oscap` | Linux | scans a system against a security profile (OpenSCAP) | `oscap xccdf eval --profile PROFILE FILE` | https://static.open-scap.org/openscap-1.3/oscap_user_manual.html |
| `ausearch` | Linux | searches the audit log | `ausearch -m AVC` | `man ausearch` |
| `fapolicyd-cli` | Linux | manages fapolicyd, which allows or blocks programs by policy | `fapolicyd-cli --list`<br>`fapolicyd-cli --update` | https://raw.githubusercontent.com/linux-application-whitelisting/fapolicyd/main/doc/fapolicyd-cli.8 |
| `podman` | Containers | runs and manages containers, no daemon needed | `podman run IMAGE`<br>`podman ps\|images\|pull\|build\|exec\|logs\|stop\|rm\|push\|login\|inspect` | `man podman` |
| `buildah` | Containers | builds container images | `buildah build -t TAG .`<br>`buildah bud\|from\|commit\|push\|images` | `man buildah` |
| `skopeo` | Containers | copies and inspects images in registries, without pulling them into local storage | `skopeo inspect docker://IMAGE`<br>`skopeo copy\|sync\|list-tags` | `man skopeo` · https://github.com/containers/skopeo/blob/main/docs/skopeo.1.md |
| `podman-compose` | Containers | runs multi-container apps from a compose file with Podman | `podman-compose up`<br>`podman-compose down` | `man podman-compose` · `podman-compose --help` (up, down) · https://github.com/containers/podman-compose |
| `toolbox` | Containers | opens a container for dev tools without changing the host | `toolbox enter`<br>`toolbox create\|list` | `man toolbox` |
| `crun` | Containers | the fast, low-level container runtime Podman uses by default on RHEL 9 and 10 | `crun list` | `man crun` · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/considerations_in_adopting_rhel_9/assembly_containers_considerations-in-adopting-rhel-9 · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/considerations_in_adopting_rhel_10/containers |
| `runc` | Containers | a low-level container runtime: the default on RHEL 8, deprecated in RHEL 9, removed in RHEL 10 | `runc list` | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/considerations_in_adopting_rhel_9/assembly_containers_considerations-in-adopting-rhel-9 · https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/10/html/considerations_in_adopting_rhel_10/containers |
| `conmon` | Containers | watches each container for Podman and CRI-O | `conmon --version` | `man conmon` |
| `crictl` | Containers | inspects containers on a Kubernetes node (CRI-O) | `crictl ps`<br>`crictl pods\|images\|logs\|inspect` | https://github.com/kubernetes-sigs/cri-tools/blob/master/docs/crictl.md |
| `docker` | Containers | the Docker command line; on RHEL, podman stands in for it | `docker run IMAGE`<br>`docker ps\|images\|pull\|build` | https://docs.redhat.com/en/documentation/red_hat_enterprise_linux/9/html/building_running_and_managing_containers/assembly_starting-with-containers_building-running-and-managing-containers |
| `oc` | OpenShift | the OpenShift command line | `oc get pods\|pod\|po`<br>`oc login\|new-app\|new-project\|project\|logs\|describe\|apply\|delete\|rsh\|adm\|status` | `oc --help` |
| `kubectl` | OpenShift | the Kubernetes command line; oc includes it | `kubectl get pods\|pod\|po`<br>`kubectl apply\|describe\|logs\|delete\|exec\|create` | `kubectl --help` · https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/get_started-usage_of_oc_and_kubectl_commands_intro |
| `helm` | OpenShift | installs packaged apps (charts) on a cluster | `helm install RELEASE CHART`<br>`helm list\|upgrade\|uninstall\|rollback`<br>`helm repo add NAME URL` | https://helm.sh/docs/helm/helm/ |
| `odo` | OpenShift | the retired OpenShift developer CLI: deprecated in October 2025, end of life since March 2026 | `odo dev`<br>`odo init\|deploy` | https://developers.redhat.com/articles/2025/10/23/odo-cli-deprecated-what-developers-need-know |
| `kn` | OpenShift | the Knative CLI for OpenShift Serverless | `kn service create NAME --image IMAGE`<br>`kn service list` | https://docs.redhat.com/en/documentation/red_hat_openshift_serverless/1.37/reference-knative_serving_cli_commands · https://github.com/knative/client/blob/main/docs/cmd/kn_service_list.md · https://knative.dev/docs/serving/autoscaling/scale-to-zero/ |
| `tkn` | OpenShift | the Tekton CLI for OpenShift Pipelines | `tkn pipeline start PIPELINE`<br>`tkn pipeline\|pipelinerun\|taskrun list\|logs` | https://docs.redhat.com/en/documentation/red_hat_openshift_pipelines/1.24/reference-op_tkn_pipeline_management · https://docs.redhat.com/en/documentation/red_hat_openshift_pipelines/1.24/reference-op_tkn_pipeline_run · https://docs.redhat.com/en/documentation/red_hat_openshift_pipelines/1.24/reference-op_tkn_task_run |
| `argocd` | OpenShift | the Argo CD CLI for OpenShift GitOps | `argocd app sync APP`<br>`argocd app list\|get`<br>`argocd login` | https://docs.redhat.com/en/documentation/red_hat_openshift_gitops/1.23/deploy-gitops_argocd_cli_synchronizing_an_application_in_default_mode · https://github.com/argoproj/argo-cd/blob/master/docs/user-guide/commands/argocd_app_get.md |
| `opm` | OpenShift | builds and maintains catalogs of Operators | `opm render IMAGE`<br>`opm init\|validate\|serve` | https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/extend-opm_cli_ref_render · https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/extend-olm_about_opm |
| `operator-sdk` | OpenShift | builds Kubernetes Operators | `operator-sdk init`<br>`operator-sdk create api`<br>`operator-sdk bundle validate` | https://github.com/operator-framework/operator-sdk/tree/master/website/content/en/docs/cli |
| `kustomize` | OpenShift | patches Kubernetes YAML without templates | `kustomize build DIR` | https://github.com/kubernetes-sigs/kustomize/tree/master/kustomize/commands/build |
| `openshift-install` | OpenShift | installs an OpenShift cluster | `openshift-install create cluster`<br>`openshift-install create install-config\|manifests\|ignition-configs` | https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/install-installation_user_infra_generate_k8s_manifest_ignition_installing_bare_metal · https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/install-installation_initializing_installing_aws_customizations |
| `oc-mirror` | OpenShift | mirrors images for disconnected OpenShift | `oc mirror -c IMAGESET.yaml --workspace file://DIR docker://REGISTRY --v2`<br>`oc mirror -c IMAGESET.yaml file://DIR --v2`<br>`oc mirror --config IMAGESET.yaml docker://REGISTRY`<br>`oc-mirror --config IMAGESET.yaml docker://REGISTRY` | https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/disconnected_environments-oc_mirror_command_reference_v2 · https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/disconnected_environments-oc_mirror_mirror_to_mirror · https://docs.redhat.com/en/documentation/openshift_container_platform/4.20/disconnected_environments-oc_mirror_about |
| `roxctl` | OpenShift | the CLI for Red Hat Advanced Cluster Security | `roxctl image check --image IMAGE`<br>`roxctl image scan --image IMAGE`<br>`roxctl deployment check --file DEPLOYMENT.yaml` | https://docs.redhat.com/en/documentation/red_hat_advanced_cluster_security_for_kubernetes/5.0/reference-check_images · https://docs.redhat.com/en/documentation/red_hat_advanced_cluster_security_for_kubernetes/5.0/reference-check_image_scan_results · https://docs.redhat.com/en/documentation/red_hat_advanced_cluster_security_for_kubernetes/5.0/reference-check_deployment_yaml_files |
| `virtctl` | OpenShift | controls VMs on OpenShift Virtualization | `virtctl console VM`<br>`virtctl start\|stop\|restart VM`<br>`virtctl ssh USER@vm/NAME` | https://docs.redhat.com/en/documentation/red_hat_openshift_virtualization/5.0/administer-virt_connecting_serial_console_virtctl · https://docs.redhat.com/en/documentation/red_hat_openshift_virtualization/5.0/administer-virt_using_virtctl_ssh_command · https://github.com/kubevirt/kubevirt/tree/main/pkg/virtctl/vm |
| `istioctl` | OpenShift | the Istio CLI behind OpenShift Service Mesh | `istioctl analyze`<br>`istioctl proxy-status` | https://docs.redhat.com/en/documentation/red_hat_openshift_service_mesh/3.5/troubleshoot-ossm_istioctl_tool_concept |
| `crc` | OpenShift | runs a single-node OpenShift cluster on your laptop (OpenShift Local) | `crc start`<br>`crc setup\|stop\|status\|delete` | https://crc.dev/docs/using/ · https://github.com/crc-org/crc/tree/main/cmd/crc/cmd |
| `rosa` | OpenShift | creates and manages Red Hat OpenShift Service on AWS | `rosa create cluster`<br>`rosa login`<br>`rosa list clusters` | https://docs.redhat.com/en/documentation/red_hat_openshift_service_on_aws/current/reference-rosa_login_sso_auth_code · https://docs.redhat.com/en/documentation/red_hat_openshift_service_on_aws/current/get_started-rosa_hcp_sts_creating_a_cluster_cli |
| `ocm` | OpenShift | the OpenShift Cluster Manager CLI | `ocm login`<br>`ocm list clusters` | https://github.com/openshift-online/ocm-cli |
| `kubeadm` | OpenShift | bootstraps a plain Kubernetes cluster (OpenShift uses its own installer) | `kubeadm init`<br>`kubeadm join` | https://kubernetes.io/docs/reference/setup-tools/kubeadm/ |
| `minikube` | OpenShift | runs a small Kubernetes cluster locally | `minikube start`<br>`minikube stop\|status\|delete` | https://minikube.sigs.k8s.io/docs/commands/ |
| `kind` | OpenShift | runs Kubernetes in containers, for testing | `kind create cluster`<br>`kind delete cluster` | https://kind.sigs.k8s.io/docs/user/quick-start/ |
| `ansible` | Ansible | runs a single Ansible task on hosts (ad hoc) | `ansible {all} -m {ping}` | `man ansible` |
| `ansible-playbook` | Ansible | runs an Ansible playbook against your hosts | `ansible-playbook -i INVENTORY PLAYBOOK.yml`<br>`ansible-playbook --check\|-C PLAYBOOK.yml`<br>`ansible-playbook --syntax-check PLAYBOOK.yml` | `man ansible-playbook` |
| `ansible-galaxy` | Ansible | installs roles and collections | `ansible-galaxy collection install {community.general}`<br>`ansible-galaxy role\|collection install\|list\|init`<br>`ansible-galaxy install -r REQUIREMENTS.yml` | `man ansible-galaxy` |
| `ansible-vault` | Ansible | encrypts secrets used by playbooks | `ansible-vault encrypt FILE`<br>`ansible-vault create\|edit\|view\|decrypt\|encrypt_string` | `man ansible-vault` |
| `ansible-doc` | Ansible | shows docs for modules and plugins | `ansible-doc -l`<br>`ansible-doc {ansible.builtin.copy}` | `man ansible-doc` |
| `ansible-inventory` | Ansible | shows or checks your inventory of hosts | `ansible-inventory --graph`<br>`ansible-inventory --list` | `man ansible-inventory` |
| `ansible-config` | Ansible | shows Ansible’s settings | `ansible-config dump`<br>`ansible-config view\|list\|init` | `man ansible-config` |
| `ansible-navigator` | Ansible | runs and explores playbooks inside execution environments | `ansible-navigator run PLAYBOOK.yml`<br>`ansible-navigator images\|collections\|doc\|exec\|inventory` | https://docs.ansible.com/projects/navigator/subcommands/ |
| `ansible-builder` | Ansible | builds execution environment images | `ansible-builder build -t TAG`<br>`ansible-builder create` | https://github.com/ansible/ansible-builder/blob/devel/src/ansible_builder/cli.py · https://github.com/ansible/ansible-builder/blob/devel/docs/definition.rst |
| `ansible-lint` | Ansible | checks playbooks for mistakes and best practice | `ansible-lint PLAYBOOK.yml`<br>`ansible-lint --fix` | https://github.com/ansible/ansible-lint/blob/main/src/ansiblelint/cli.py |
| `ansible-pull` | Ansible | pulls a playbook from Git and runs it locally | `ansible-pull -U REPO_URL` | `man ansible-pull` |
| `ansible-console` | Ansible | an interactive console for ad hoc tasks | `ansible-console -i INVENTORY` | `man ansible-console` |
| `ansible-test` | Ansible | tests Ansible collections | `ansible-test sanity`<br>`ansible-test units\|integration` | `ansible-test --help` |
| `ansible-creator` | Ansible | scaffolds new collections and playbook projects | `ansible-creator init collection NAMESPACE.NAME`<br>`ansible-creator init playbook\|execution_env` | https://github.com/ansible/ansible-creator/blob/main/src/ansible_creator/arg_parser.py |
| `ansible-rulebook` | Ansible | runs Event-Driven Ansible rulebooks | `ansible-rulebook -r RULEBOOK.yml -i INVENTORY` | https://github.com/ansible/ansible-rulebook/blob/main/ansible_rulebook/cli.py · https://github.com/ansible/ansible-rulebook (README: event-driven automation) |
| `molecule` | Ansible | tests Ansible roles, playbooks and collections | `molecule test`<br>`molecule create\|converge\|verify\|destroy` | https://github.com/ansible/molecule/tree/main/src/molecule/command |
| `awx` | Ansible | the CLI for AWX, the upstream project of the automation controller | `awx job_templates list`<br>`awx job_templates launch` | https://github.com/ansible/awx/blob/devel/awxkit/awxkit/cli/docs/source/usage.rst · https://github.com/ansible/awx/blob/devel/awxkit/awxkit/cli/docs/source/authentication.rst |

## Learning trains

The eight learning trains (`TRAINS` in `game.js`) and the connecting trains that review them use commands from the table above. Each carriage's sentence is that command's Express clue below if it has one, otherwise its one-liner above, so every sentence the trains show and ask about is checked here.

## Express clues

Each clue's answer and form come from the command rows above; the clue restates that command's job (for the everyday Linux tier, the one-liner checked against the man page). Clue claims about a product or a workflow were checked against the page listed for the answer.

Tiers: 1 everyday Linux (×2, length hint), 2 common Red Hat tools (×3), 3 the tool and its common form (×4), 4 deep cuts for specialists, after six solves (×5).

| Tier | Clue | Answer |
| --- | --- | --- |
| 1 everyday Linux | Start, stop, enable or check a service on a systemd host. | `systemctl` |
| 1 everyday Linux | Read the log that systemd keeps, filtered by service or by boot. | `journalctl` |
| 1 everyday Linux | Install, update or remove software packages on RHEL. | `dnf` or `yum` |
| 1 everyday Linux | Run and manage containers on RHEL with no background daemon. | `podman` |
| 1 everyday Linux | Set the time zone or turn network time sync on. | `timedatectl` |
| 1 everyday Linux | Copy only what changed between two folders, locally or over SSH. | `rsync` |
| 1 everyday Linux | Log in to a remote server over an encrypted connection. | `ssh` |
| 1 everyday Linux | Pack a folder into a single archive file, or unpack one. | `tar` |
| 1 everyday Linux | Search a log file for every line that contains the word error. | `grep` |
| 1 everyday Linux | Change who may read, write or run a file. | `chmod` |
| 1 everyday Linux | Track changes to your code and share them through a repository. | `git` |
| 1 everyday Linux | Look through a folder tree for every file bigger than 1 GB. | `find` |
| 1 everyday Linux | Hand a file over to another user so it belongs to them. | `chown` |
| 1 everyday Linux | How much space is left on each mounted file system? | `df` |
| 1 everyday Linux | List the processes running on this host right now. | `ps` or `top` or `htop` |
| 1 everyday Linux | Send a signal to a process to stop it. | `kill` |
| 1 everyday Linux | Fetch a web page or call a REST API from the terminal. | `curl` |
| 1 everyday Linux | Show the last lines of a log file, and keep watching for new ones. | `tail` |
| 1 everyday Linux | Create a new user account on this host. | `useradd` |
| 1 everyday Linux | Give this machine a new name, such as web01.example.com. | `hostnamectl` |
| 1 everyday Linux | Show this host’s network addresses, links and routes. | `ip` |
| 2 Red Hat tools | The OpenShift command line: log in, create projects, look at pods. | `oc` |
| 2 Red Hat tools | The upstream Kubernetes command line (oc includes everything it does). | `kubectl` |
| 2 Red Hat tools | Run a YAML file of Ansible plays against the hosts in your inventory. | `ansible-playbook` |
| 2 Red Hat tools | Encrypt an Ansible file of secrets so it can sit safely in Git. | `ansible-vault` |
| 2 Red Hat tools | Open a port or allow a service through the zone-based packet filter on RHEL. | `firewall-cmd` |
| 2 Red Hat tools | Set up a network connection from the terminal with NetworkManager. | `nmcli` |
| 2 Red Hat tools | Register a RHEL system with Red Hat and see which repositories are enabled. | `subscription-manager` |
| 2 Red Hat tools | Install a packaged app, called a chart, on a Kubernetes cluster. | `helm` |
| 2 Red Hat tools | Install Ansible collections and roles that someone else published. | `ansible-galaxy` |
| 2 Red Hat tools | Copy an image from one registry to another without pulling it into local storage. | `skopeo` |
| 2 Red Hat tools | Make an OCI image from a Containerfile, without a daemon, on RHEL. | `buildah` |
| 2 Red Hat tools | Open a container that holds your dev tools, without changing the host OS. | `toolbox` |
| 2 Red Hat tools | Run a play inside an execution environment and browse the results in a text UI. | `ansible-navigator` |
| 2 Red Hat tools | Catch mistakes and style problems in your YAML automation before it runs. | `ansible-lint` |
| 2 Red Hat tools | Look up every option a module accepts without leaving the terminal. | `ansible-doc` |
| 2 Red Hat tools | Let a web server listen on a non-standard port under SELinux, and keep it that way. | `semanage` |
| 2 Red Hat tools | Files you moved carry the wrong SELinux label. Put the default labels back. | `restorecon` |
| 2 Red Hat tools | Show the full SELinux picture: mode, loaded policy and more, not just the mode. | `sestatus` |
| 2 Red Hat tools | Collect a diagnostic archive to attach to a support case. | `sos` |
| 2 Red Hat tools | Move a host to a new OS image that was built like a container image. | `bootc` |
| 2 Red Hat tools | Which process is listening on port 443? Show the listening sockets. | `ss` or `lsof` |
| 3 tool + form | List the pods in your current OpenShift project. | `oc get pods` or `kubectl get pods` |
| 3 tool + form | Read what a pod printed to its output. | `oc logs` or `kubectl logs` |
| 3 tool + form | Create a new OpenShift project to work in. | `oc new-project` |
| 3 tool + form | List the containers that are running right now. | `podman ps` or `docker ps` |
| 3 tool + form | Start a new container from an image. | `podman run` or `docker run` |
| 3 tool + form | Check whether a service is running and see its latest log lines. | `systemctl status` |
| 3 tool + form | Read the log of one service only. | `journalctl -u` |
| 3 tool + form | Follow the system log live as new lines arrive. | `journalctl -f` |
| 3 tool + form | Install a package from the enabled repositories. | `dnf install` or `yum install` |
| 3 tool + form | Dry-run your automation: report what would change without changing anything. | `ansible-playbook --check` |
| 3 tool + form | Lock a vars file that holds a password behind a passphrase. | `ansible-vault encrypt` |
| 3 tool + form | Fetch one collection by name from the community hub. | `ansible-galaxy collection install` |
| 3 tool + form | Run a playbook inside an execution environment. | `ansible-navigator run` |
| 3 tool + form | Unpack the compressed archive release-1.4.tgz. | `tar -xf` |
| 3 tool + form | Show the TCP ports this host is listening on. | `ss -tl` |
| 3 tool + form | Read an image’s labels and digest in a registry without pulling it. | `skopeo inspect` |
| 3 tool + form | Allow the https service through the host’s packet filter. | `firewall-cmd --add-service` |
| 3 tool + form | Which installed package owns the file /etc/ssh/sshd_config? | `rpm -qf` |
| 3 tool + form | Make a script executable. | `chmod +x` |
| 3 tool + form | Create a key pair for password-free logins to other hosts, of a modern type such as ed25519. | `ssh-keygen -t` |
| 3 tool + form | Copy a remote repository and all its history to your machine. | `git clone` |
| 3 tool + form | Install a chart as a named release. | `helm install` |
| 3 tool + form | Open the serial console of a VM on OpenShift Virtualization. | `virtctl console` |
| 3 tool + form | Fetch and stage the newest version of the host’s OS image. | `bootc upgrade` |
| 3 tool + form | Register this RHEL host with Red Hat. | `subscription-manager register` |
| 3 tool + form | Sync a GitOps application now instead of waiting for the next poll. | `argocd app sync` |
| 4 deep cut | Check an image against your Advanced Cluster Security policies from a CI job. | `roxctl` |
| 4 deep cut | Build a file-based catalog of Operator bundles for a cluster to install from. | `opm` |
| 4 deep cut | Copy release and Operator images into a registry for a cluster with no internet access. | `oc-mirror` |
| 4 deep cut | Upgrade a RHEL host to the next major version in place. | `leapp` |
| 4 deep cut | Rebuild the initial RAM disk the kernel boots with. | `dracut` |
| 4 deep cut | Add a kernel argument to every boot entry. | `grubby` |
| 4 deep cut | Start a pipeline run and follow its logs in OpenShift Pipelines (Tekton). | `tkn` |
| 4 deep cut | Run a small single-node OpenShift cluster on your laptop (OpenShift Local). | `crc` |
| 4 deep cut | Spin up throwaway instances to test a role, then destroy them. | `molecule` |
| 4 deep cut | Deploy a service that scales to zero when nobody calls it (OpenShift Serverless). | `kn` |
| 4 deep cut | React to an event, like an alert from monitoring, by running automation on its own. | `ansible-rulebook` |
| 4 deep cut | Package Python libraries, collections and system packages into an execution environment image. | `ansible-builder` |
| 4 deep cut | Switch the host to a performance profile made for a database or a VM host. | `tuned-adm` |
| 4 deep cut | Look at the containers on an OpenShift node from below the API, through CRI-O. | `crictl` |
| 4 deep cut | Send this host’s system data to Red Hat Lightspeed so it can flag risks. | `insights-client` |
| 4 deep cut | Start, stop or open the console of a virtual machine running on OpenShift. | `virtctl` |
| 4 deep cut | Sync an app to the state in Git, from the terminal, in OpenShift GitOps. | `argocd` |
| 4 deep cut | Scan a system against a security profile such as a DISA STIG or a CIS benchmark. | `oscap` |
