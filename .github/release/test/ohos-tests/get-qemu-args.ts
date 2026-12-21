import { KEY } from './key.ts';

/**
 * The QEMU arguments of the image's own run script, without a window. -snapshot keeps
 * the images as they are.
 */
export function getQemuArgs(images: string): string[] {
    const drives: string[] = [
        'updater',
        'system',
        'vendor',
        'userdata',
    ].flatMap((name, i) => [
        '-drive',
        `if=none,file=${images}/${name}.img,format=raw,id=${name},index=${i}`,
        '-device',
        `virtio-blk-pci,drive=${name}`,
    ]);
    const mounts: string[] = [
        'system=/dev/block/vdb@/usr@ext4@ro,barrier=1@wait,required',
        'vendor=/dev/block/vdc@/vendor@ext4@ro,barrier=1@wait,required',
        'misc=/dev/block/vda@/misc@none@none=@wait,required',
    ].map((m) => `ohos.required_mount.${m}`);

    return [
        '-snapshot',
        '-machine',
        'q35',
        '-enable-kvm',
        '-cpu',
        'host',
        '-smp',
        '4',
        '-m',
        '4096M',
        '-vga',
        'none',
        '-device',
        'virtio-gpu-pci,xres=360,yres=720,max_outputs=1,addr=08.0',
        '-display',
        'none',
        '-serial',
        'stdio',
        '-monitor',
        'none',
        '-rtc',
        'base=utc,clock=host',
        '-initrd',
        `${images}/ramdisk.img`,
        '-kernel',
        `${images}/bzImage`,
        ...drives,
        '-append',
        [
            'ip=dhcp loglevel=4 console=ttyS0,115200 init=init root=/dev/ram0 rw',
            'ohos.boot.hardware=x86_general',
            ...mounts,
        ].join(' '),
        '-netdev',
        `user,id=net0,hostfwd=tcp:${KEY}-:55555`,
        '-device',
        'virtio-net-pci,netdev=net0',
    ];
}
