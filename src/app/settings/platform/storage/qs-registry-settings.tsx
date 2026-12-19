'use client';

import type { z } from "zod";
import { SubmitButton } from "@/components/custom/submit-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Form } from "@/components/ui/form";
import { FormUtils } from "@/frontend/utils/form.utilts";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ServerActionResult } from "@/shared/model/server-action-error-return.model";
import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { setRegistryStorageLocation } from "../../actions";
import type { S3TargetSelection } from "@/shared/model/s3-target-selection.model";
import { RegistryStorageLocationSettingsModel, registryStorageLocationSettingsZodModel } from "@/shared/model/registry-storage-location-settings.model";
import SelectFormField from "@/components/custom/select-form-field";
import { Constants } from "@/shared/utils/constants";
import Link from "next/link";

export default function QuickStackRegistrySettings({
    registryStorageLocation,
    s3Targets
}: {
    registryStorageLocation: string;
    s3Targets: S3TargetSelection[];
}) {
    const form = useForm<z.input<typeof registryStorageLocationSettingsZodModel>, unknown, z.output<typeof registryStorageLocationSettingsZodModel>>({
        resolver: zodResolver(registryStorageLocationSettingsZodModel),
        defaultValues: {
            registryStorageLocation: registryStorageLocation || Constants.INTERNAL_REGISTRY_LOCATION,
        }
    });

    const [state, formAction] = useActionState((state: ServerActionResult<any, any>,
        payload: RegistryStorageLocationSettingsModel) =>
        setRegistryStorageLocation(state, payload),
        FormUtils.getInitialFormState<typeof registryStorageLocationSettingsZodModel>());

    useEffect(() => {
        if (state.status === 'success') {
            toast.success('Registry settings updated successfully. It may take a few seconds for the changes to take effect.');
        }
        FormUtils.mapValidationErrorsToForm<typeof registryStorageLocationSettingsZodModel>(state, form)
    }, [form, state]);

    return <>
        <Card>
            <CardHeader>
                <CardTitle>Registry Storage Location</CardTitle>
                <CardDescription>
                    After a build the Docker Image is stored on the server by default. This can take up a lot of disk space.
                    If your want to store all Docker Images from the registry in an external S3 Storage you can configure it here.
                </CardDescription>
            </CardHeader>
            <Form {...form}>
                <form action={() => form.handleSubmit((data) => {
                    return formAction(data);
                })()}>
                    <CardContent className="space-y-4">

                        <SelectFormField
                            form={form}
                            name="registryStorageLocation"
                            label="Registry Storage Location"
                            formDescription={<>
                                S3 Storage Locations can be configured <span className="underline"><Link href="/settings/integrations/s3-targets">here</Link></span>.
                            </>}
                            values={[
                                [Constants.INTERNAL_REGISTRY_LOCATION, 'Use internal Cluster Storage'],
                                ...s3Targets.map((target) =>
                                    [target.id, `S3: ${target.name}`])
                            ] as [string, string][]}
                        />

                    </CardContent>
                    <CardFooter className="gap-4">
                        <SubmitButton>Save</SubmitButton>
                        <p className="text-red-500">{state?.message}</p>
                    </CardFooter>
                </form>
            </Form >
        </Card >

    </>;
}
