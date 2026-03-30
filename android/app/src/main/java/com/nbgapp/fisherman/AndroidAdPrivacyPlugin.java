package com.nbgapp.fisherman;

import android.app.Activity;

import androidx.annotation.NonNull;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.ump.ConsentDebugSettings;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

@CapacitorPlugin(name = "AndroidAdPrivacy")
public class AndroidAdPrivacyPlugin extends Plugin {
    private ConsentInformation mConsentInformation;

    @Override
    public void load() {
        super.load();
        mConsentInformation = UserMessagingPlatform.getConsentInformation(getContext());
    }

    @PluginMethod
    public void requestConsentInfo(final PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Trying to request consent info but the Activity is null");
            return;
        }

        ensureConsentInformation();
        final ConsentRequestParameters consentRequestParameters = buildConsentRequestParameters(call);

        mConsentInformation.requestConsentInfoUpdate(
            activity,
            consentRequestParameters,
            () -> call.resolve(buildConsentInfo()),
            formError -> call.reject(formError.getMessage())
        );
    }

    @PluginMethod
    public void loadAndShowConsentFormIfRequired(final PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Trying to show the consent form but the Activity is null");
            return;
        }

        ensureConsentInformation();
        activity.runOnUiThread(() ->
            UserMessagingPlatform.loadAndShowConsentFormIfRequired(
                activity,
                formError -> {
                    if (formError != null) {
                        call.reject(formError.getMessage());
                        return;
                    }

                    call.resolve(buildConsentInfo());
                }
            )
        );
    }

    @PluginMethod
    public void showPrivacyOptionsForm(final PluginCall call) {
        final Activity activity = getActivity();
        if (activity == null) {
            call.reject("Trying to show the privacy options form but the Activity is null");
            return;
        }

        ensureConsentInformation();
        if (!isPrivacyOptionsRequired()) {
            call.resolve(buildConsentInfo());
            return;
        }

        activity.runOnUiThread(() ->
            UserMessagingPlatform.showPrivacyOptionsForm(
                activity,
                formError -> {
                    if (formError != null) {
                        call.reject(formError.getMessage());
                        return;
                    }

                    call.resolve(buildConsentInfo());
                }
            )
        );
    }

    private void ensureConsentInformation() {
        if (mConsentInformation == null) {
            mConsentInformation = UserMessagingPlatform.getConsentInformation(getContext());
        }
    }

    @NonNull
    private ConsentRequestParameters buildConsentRequestParameters(PluginCall call) {
        final ConsentRequestParameters.Builder paramsBuilder = new ConsentRequestParameters.Builder();
        final ConsentDebugSettings.Builder debugSettingsBuilder = new ConsentDebugSettings.Builder(getContext());

        final JSArray testDeviceIdentifiers = call.getArray("testDeviceIdentifiers");
        if (testDeviceIdentifiers != null) {
            for (int i = 0; i < testDeviceIdentifiers.length(); i++) {
                final String deviceId = testDeviceIdentifiers.optString(i, null);
                if (deviceId != null && !deviceId.isBlank()) {
                    debugSettingsBuilder.addTestDeviceHashedId(deviceId);
                }
            }
        }

        if (call.getData().has("debugGeography")) {
            final Integer debugGeography = call.getInt("debugGeography");
            if (debugGeography != null) {
                debugSettingsBuilder.setDebugGeography(debugGeography);
            }
        }

        paramsBuilder.setConsentDebugSettings(debugSettingsBuilder.build());

        if (call.getData().has("tagForUnderAgeOfConsent")) {
            final Boolean tagForUnderAgeOfConsent = call.getBoolean("tagForUnderAgeOfConsent");
            if (tagForUnderAgeOfConsent != null) {
                paramsBuilder.setTagForUnderAgeOfConsent(tagForUnderAgeOfConsent);
            }
        }

        return paramsBuilder.build();
    }

    @NonNull
    private JSObject buildConsentInfo() {
        ensureConsentInformation();

        final JSObject consentInfo = new JSObject();
        consentInfo.put("status", getConsentStatusString(mConsentInformation.getConsentStatus()));
        consentInfo.put("isConsentFormAvailable", mConsentInformation.isConsentFormAvailable());
        consentInfo.put("isPrivacyOptionsRequired", isPrivacyOptionsRequired());
        consentInfo.put("canRequestAds", mConsentInformation.canRequestAds());
        return consentInfo;
    }

    private boolean isPrivacyOptionsRequired() {
        return mConsentInformation.getPrivacyOptionsRequirementStatus()
            == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    @NonNull
    private String getConsentStatusString(int consentConstant) {
        switch (consentConstant) {
            case com.google.android.ump.ConsentInformation.ConsentStatus.REQUIRED:
                return "REQUIRED";
            case com.google.android.ump.ConsentInformation.ConsentStatus.NOT_REQUIRED:
                return "NOT_REQUIRED";
            case com.google.android.ump.ConsentInformation.ConsentStatus.OBTAINED:
                return "OBTAINED";
            case com.google.android.ump.ConsentInformation.ConsentStatus.UNKNOWN:
            default:
                return "UNKNOWN";
        }
    }
}
